// What runs, in which order, and how: read by mise run dev and down here, and by Ansible on the server.
// infrastructure/stack.json lists the services; each is a Kubernetes YAML that podman kube play starts, with the
// ConfigMaps of its module from config/<environment>/<module>.yaml, the Secrets from config/<environment>/secrets/ and
// the ports from config/<environment>/ports.json. Inside the network of the stack, services reach each other by name.
import { spawnSync, type SpawnSyncOptions } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export interface Service { name: string; module: string; file: string; job?: boolean; environments?: string[] }
export const stack: { network: string; services: Service[] } = JSON.parse(readFileSync("infrastructure/stack.json", "utf8"));

/** The services of an environment: all, but those that name the environments where they run. */
export const servicesOf = (environment: string) => stack.services.filter((each) => !each.environments || each.environments.includes(environment));

/** The ports of each service reached from outside its pod, in config/<environment>/ports.json: as podman --publish. */
export function ports(environment: string): Record<string, string[]> {
    const file = join("config", environment, "ports.json");
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

export class Failure extends Error {}

/** Runs a program without a shell; a failure says which. */
export function run(program: string, args: string[], { input, capture = false, accept = [0] }: { input?: string; capture?: boolean; accept?: number[] } = {}) {
    const options: SpawnSyncOptions = { input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: [input === undefined ? "inherit" : "pipe", capture ? "pipe" : "inherit", "inherit"] };
    const result = spawnSync(program, args, options);
    if (result.error) throw new Failure(`${program} did not start: ${result.error.message}`);
    if (!accept.includes(result.status ?? 1)) throw new Failure(`${program} ${args[0] ?? ""} ended with ${result.status}`);
    return { status: result.status ?? 1, output: String(result.stdout ?? "") };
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

export const configFile = (environment: string, module: string) => join("config", environment, `${module}.yaml`);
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
