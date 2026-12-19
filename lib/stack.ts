// What runs, and how: config/<environment>/kustomization.yaml composes the infrastructure and the adapters of each
// module; kustomize renders it into Kubernetes objects, and each Pod starts with podman kube play, together with the
// ConfigMaps and volumes it names. There is no order: every Pod starts at once and waits by itself (init containers)
// for what it needs. The Secrets come from config/<environment>/secrets/, decrypted in memory.
import { spawn, spawnSync, type SpawnSyncOptions } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The network the Pods share: inside it they reach each other by name. Kubernetes has one per cluster. */
export const network = "anima";

export class Failure extends Error {}

/** Runs a program without a shell; a failure says which. */
export function run(program: string, args: string[], { input, capture = false, accept = [0] }: { input?: string; capture?: boolean; accept?: number[] } = {}) {
    const options: SpawnSyncOptions = { input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: [input === undefined ? "inherit" : "pipe", capture ? "pipe" : "inherit", "inherit"] };
    const result = spawnSync(program, args, options);
    if (result.error) throw new Failure(`${program} did not start: ${result.error.message}`);
    if (!accept.includes(result.status ?? 1)) throw new Failure(`${program} ${args[0] ?? ""} ended with ${result.status}`);
    return { status: result.status ?? 1, output: String(result.stdout ?? "") };
}

/** The same, without waiting: for the Pods that start together. */
export function runAsync(program: string, args: string[], input?: string): Promise<{ status: number; output: string }> {
    return new Promise((resolve, reject) => {
        const child = spawn(program, args, { stdio: ["pipe", "pipe", "pipe"] });
        let output = "";
        child.stdout.on("data", (chunk) => (output += chunk));
        child.stderr.on("data", (chunk) => (output += chunk));
        child.on("error", (error) => reject(new Failure(`${program} did not start: ${error.message}`)));
        child.on("close", (status) => resolve({ status: status ?? 1, output }));
        child.stdin.end(input ?? "");
    });
}

/** Ends the task with one line instead of a stack, for a failure that the reader can correct. */
export async function task(body: () => void | Promise<void>) {
    try {
        await body();
    } catch (error) {
        console.error(error instanceof Failure ? error.message : error);
        process.exitCode = 1;
    }
}

// --- What kustomize renders ---------------------------------------------------------------------------------------

export interface KubeObject { apiVersion: string; kind: string; metadata: { name: string; annotations?: Record<string, string> }; spec?: any; data?: Record<string, string> }

/** The annotation of a job that runs on a schedule (daily, or a systemd OnCalendar), not with the stack. */
export const scheduleAnnotation = "anima.cocreiamo.dev/schedule";

/** Every object of an environment, as kustomize renders config/<environment>. */
export function render(environment: string): KubeObject[] {
    const folder = join("config", environment);
    if (!existsSync(join(folder, "kustomization.yaml"))) throw new Failure(`${folder}/kustomization.yaml does not exist`);
    const yaml = run("kustomize", ["build", folder], { capture: true }).output;
    const json = run("yq", ["--output-format", "json", "--indent", "0", "."], { input: yaml, capture: true }).output;
    const objects: KubeObject[] = json.split("\n").filter((line) => line.trim()).map((line) => JSON.parse(line));
    // Every image is pinned by digest: what is on the computer is what was asked for. Without a policy, podman kube
    // play asks the registry whether there is a newer one, and on a slow network that request can hang for hours.
    for (const pod of objects.filter((each) => each.kind === "Pod")) {
        for (const container of [...(pod.spec?.initContainers ?? []), ...(pod.spec?.containers ?? [])]) {
            if (!String(container.image).includes("@sha256:")) throw new Failure(`${pod.metadata.name}: the image of ${container.name} is not pinned by digest`);
            container.imagePullPolicy ??= "IfNotPresent";
        }
    }
    return objects;
}

/** What a Pod names: its ConfigMaps, Secrets and claims, wherever in its spec. */
export function references(pod: KubeObject) {
    const found = { configMaps: new Set<string>(), secrets: new Set<string>(), claims: new Set<string>() };
    for (const volume of pod.spec?.volumes ?? []) {
        if (volume.configMap) found.configMaps.add(volume.configMap.name);
        if (volume.secret) found.secrets.add(volume.secret.secretName);
        if (volume.persistentVolumeClaim) found.claims.add(volume.persistentVolumeClaim.claimName);
    }
    for (const container of [...(pod.spec?.initContainers ?? []), ...(pod.spec?.containers ?? [])]) {
        for (const source of container.envFrom ?? []) {
            if (source.configMapRef) found.configMaps.add(source.configMapRef.name);
            if (source.secretRef) found.secrets.add(source.secretRef.name);
        }
        for (const variable of container.env ?? []) {
            if (variable.valueFrom?.configMapKeyRef) found.configMaps.add(variable.valueFrom.configMapKeyRef.name);
            if (variable.valueFrom?.secretKeyRef) found.secrets.add(variable.valueFrom.secretKeyRef.name);
        }
    }
    return found;
}

export interface PodGroup { name: string; job: boolean; schedule?: string; secrets: Set<string>; objects: KubeObject[] }

/** Each Pod with the ConfigMaps and claims it names: what podman kube play starts together. */
export function podGroups(objects: KubeObject[]): PodGroup[] {
    const byKind = (kind: string, name: string) => objects.find((each) => each.kind === kind && each.metadata.name === name);
    sharedVolumes(objects.filter((each) => each.kind === "Pod"));
    return objects.filter((each) => each.kind === "Pod").map((pod) => {
        const named = references(pod);
        const missing = [...named.configMaps].filter((name) => !byKind("ConfigMap", name));
        if (missing.length) throw new Failure(`${pod.metadata.name} names ConfigMaps that nothing defines: ${missing.join(", ")}`);
        const objectsOfPod = [
            ...[...named.claims].map((name) => byKind("PersistentVolumeClaim", name)).filter((each): each is KubeObject => !!each),
            ...[...named.configMaps].map((name) => byKind("ConfigMap", name)!),
            pod,
        ];
        return { name: pod.metadata.name, job: ["Never", "OnFailure"].includes(pod.spec?.restartPolicy), schedule: pod.metadata.annotations?.[scheduleAnnotation], secrets: named.secrets, objects: objectsOfPod };
    });
}

/** Podman names the volume of an emptyDir after it, of a Secret or a ConfigMap after the object, of a claim after the
 * claim: two Pods whose emptyDirs have the same name share one volume, and an emptyDir named as a Secret writes beside
 * its keys. Kubernetes gives each Pod its own; here each emptyDir needs a name that nothing else has. */
function sharedVolumes(pods: KubeObject[]) {
    const owners = new Map<string, string>();
    const claim = (name: string, owner: string) => {
        const other = owners.get(name);
        if (other !== undefined && other !== owner) throw new Failure(`The volume ${name} would be shared by ${other} and ${owner}: give the emptyDir a name of its own`);
        owners.set(name, owner);
    };
    for (const pod of pods) for (const volume of pod.spec?.volumes ?? []) {
        if (volume.emptyDir) claim(volume.name, `the emptyDir of ${pod.metadata.name}`);
        else if (volume.secret) claim(volume.secret.secretName, `the Secret ${volume.secret.secretName}`);
        else if (volume.configMap) claim(volume.configMap.name, `the ConfigMap ${volume.configMap.name}`);
        else if (volume.persistentVolumeClaim) claim(volume.persistentVolumeClaim.claimName, `the claim ${volume.persistentVolumeClaim.claimName}`);
    }
}

export const toYaml = (objects: KubeObject[]) => objects.map((each) => JSON.stringify(each)).join("\n---\n");

// --- Secrets ------------------------------------------------------------------------------------------------------

export const secretsFile = (environment: string, module: string) => join("config", environment, "secrets", `${module}.sops.yaml`);

export function modules(environment: string): string[] {
    const folder = join("config", environment, "secrets");
    return existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(".sops.yaml")).map((name) => name.replace(/\.sops\.yaml$/, "")) : [];
}

/** The secrets of a module, decrypted in memory: service, key, value. */
export function secrets(environment: string, module: string): Record<string, Record<string, string>> {
    const file = secretsFile(environment, module);
    if (!existsSync(file)) return {};
    return JSON.parse(run("sops", ["decrypt", "--output-type", "json", file], { capture: true }).output);
}

/** A Kubernetes Secret for each service of the module, as podman kube play reads them. */
export function manifests(values: Record<string, Record<string, string>>): string {
    return Object.entries(values)
        .map(([service, data]) => JSON.stringify({ apiVersion: "v1", kind: "Secret", metadata: { name: service }, stringData: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value ?? "")])) }))
        .join("\n---\n");
}
