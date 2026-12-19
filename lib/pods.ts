// Starting Pods with podman kube play, and waiting until they are healthy: what mise run dev and mise run backup share.
import { existsSync } from "node:fs";
import { Failure, manifests, modules, network, run, runAsync, secrets, toYaml, type PodGroup } from "./stack.ts";

/** Gives Podman the Secrets of each module; returns the names of those that changed since the last time. */
const loaded = new Map<string, string>();
export function loadSecrets(environment: string): Set<string> {
    const changed = new Set<string>();
    for (const module of modules(environment)) {
        const values = secrets(environment, module);
        for (const [service, data] of Object.entries(values)) {
            const text = JSON.stringify(data);
            if (loaded.get(service) !== text) changed.add(service);
            loaded.set(service, text);
        }
        run("podman", ["kube", "play", "--replace", "-"], { input: manifests(values), capture: true });
    }
    return changed;
}

/** Downloads the images that are missing, one at a time: many podman kube play pulling at once stall on the lock of
 * the storage. Then the Pods start together. */
export function pull(groups: PodGroup[]) {
    const images = new Set<string>();
    for (const group of groups) for (const object of group.objects) for (const container of [...(object.spec?.initContainers ?? []), ...(object.spec?.containers ?? [])]) images.add(container.image);
    for (const image of images) {
        if (run("podman", ["image", "exists", image], { accept: [0, 1] }).status === 0) continue;
        console.log(`pulling ${image}`);
        run("podman", ["pull", "--quiet", image], { capture: true });
    }
}

export async function start(groups: PodGroup[]) {
    pull(groups);
    const results = await Promise.all(groups.map(async (group) => ({ group, ...(await runAsync("podman", ["kube", "play", "--replace", "--network", network, "-"], toYaml(group.objects))) })));
    for (const { group, status, output } of results) {
        if (status !== 0) {
            // An init container that failed: its logs say why; podman kube play does not.
            for (const each of states(group).filter((container) => container.status === "exited" && container.exitCode !== 0)) {
                console.error(`${each.name} ended with ${each.exitCode}:`);
                run("podman", ["logs", "--tail", "40", each.name], { accept: [0, 125] });
            }
            throw new Failure(`${group.name} did not start:\n${output.trim()}`);
        }
        console.log(`${group.name}: started`);
    }
}

export interface State { name: string; status: string; health: string; exitCode: number }
export function states(group: PodGroup): State[] {
    const names = run("podman", ["ps", "-a", "--filter", `pod=${group.name}`, "--format", "{{.Names}}"], { capture: true }).output.split("\n").filter((name) => name && !name.endsWith("-infra"));
    if (names.length === 0) return [];
    const inspected = JSON.parse(run("podman", ["inspect", ...names], { capture: true }).output);
    return inspected.map((each: any) => ({ name: each.Name, status: each.State.Status, health: each.State.Health?.Status ?? "", exitCode: each.State.ExitCode }));
}

/** Waits until every job has ended well and every container with a probe is healthy; says which are not. */
export async function waitHealthy(groups: PodGroup[], seconds: number) {
    const deadline = Date.now() + seconds * 1000;
    const pending = new Set(groups.map((group) => group.name));
    while (pending.size > 0) {
        for (const group of groups.filter((each) => pending.has(each.name))) {
            const current = states(group);
            if (group.job) {
                if (current.length && current.every((each) => each.status === "exited")) {
                    const failed = current.filter((each) => each.exitCode !== 0);
                    for (const each of current) run("podman", ["logs", each.name]);
                    if (failed.length) throw new Failure(`${group.name}: ${failed.map((each) => `${each.name} ended with ${each.exitCode}`).join(", ")}`);
                    console.log(`${group.name}: done`);
                    pending.delete(group.name);
                }
            } else if (current.length && current.every((each) => each.status === "running" && (each.health === "" || each.health === "healthy"))) {
                console.log(`${group.name}: healthy`);
                pending.delete(group.name);
            }
        }
        if (pending.size === 0) break;
        if (Date.now() > deadline) {
            const report = groups.filter((each) => pending.has(each.name)).flatMap(states).map((each) => `${each.name} ${each.status} ${each.health}`.trim());
            throw new Failure(`Not healthy after ${seconds} s:\n  ${report.join("\n  ")}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
    }
}

/** Runs the probes where no systemd does: Podman runs them from a timer of systemd, and in the devcontainer there is
 * none, so every container would stay starting. Each container at the interval of its probe, the startup probe until it
 * passes; podman healthcheck run then does what the timer does, a restart too when the liveness probe fails. It runs
 * while this task does: mise run dev without --once. */
export function runProbes() {
    if (existsSync("/run/systemd/system")) return;
    const last = new Map<string, number>();
    const running = new Set<string>();
    const tick = async () => {
        // Pods being replaced give warnings here, on containers that are gone: not worth showing.
        const ids = (await runAsync("podman", ["ps", "--filter", "health=starting", "--filter", "health=healthy", "--filter", "health=unhealthy", "--format", "{{.ID}}"])).output.split("\n").filter((line) => /^[0-9a-f]{12}$/.test(line));
        if (ids.length === 0) return;
        const listed = await runAsync("podman", ["inspect", "--format", "json", ...ids]);
        const inspected = listed.status === 0 ? JSON.parse(listed.output) : [];
        await Promise.all(inspected.map(async (each: any) => {
            const startup = each.Config?.StartupHealthCheck;
            const probe = startup && each.State?.Health?.Status === "starting" ? startup : each.Config?.Healthcheck;
            const interval = (probe?.Interval ?? 30e9) / 1e6;
            if (running.has(each.Id) || Date.now() - (last.get(each.Id) ?? 0) < interval) return;
            running.add(each.Id);
            last.set(each.Id, Date.now());
            await runAsync("podman", ["healthcheck", "run", each.Id]);
            running.delete(each.Id);
        }));
    };
    setInterval(() => void tick().catch(() => {}), 2000).unref();
}
