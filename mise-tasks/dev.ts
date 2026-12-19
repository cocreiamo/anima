#!/usr/bin/env node
//MISE description="Start the whole stack as on the server, with the configuration of this computer, and restart what you change"
//USAGE flag "--environment <environment>" default="local" help="The folder of config/ to use"
//USAGE flag "--once" help="Start it, wait until every service is healthy, and end, without watching"
//USAGE flag "--timeout <seconds>" default="900" help="How long to wait for every service to be healthy"
// Every Pod starts at once, but the jobs that run on a schedule (mise run backup): each waits by itself for what it needs, and its startup and liveness probes say when it
// is up. Then it watches config/<environment>, infrastructure and modules: a change renders the environment again and
// restarts only the Pods whose objects, or whose Secrets, changed. The code in upstream/ is not watched: Copybara
// replaces it, we do not write there.
import { watch } from "node:fs";
import { Failure, network, podGroups, render, run, task, toYaml, type PodGroup } from "../lib/stack.ts";
import { loadSecrets, runProbes, start, waitHealthy } from "../lib/pods.ts";

/** The Pods that start with the stack: all, but the jobs on a schedule. */
const withTheStack = (groups: PodGroup[]) => groups.filter((group) => !group.schedule);

const environment = process.env.usage_environment ?? "local";

/** The Pods as last started, to restart only what changes. */
const started = new Map<string, string>();
function remember(groups: PodGroup[]) {
    for (const group of groups) started.set(group.name, toYaml(group.objects));
}

function watchChanges() {
    let timer: NodeJS.Timeout | undefined;
    const apply = async () => {
        try {
            const changedSecrets = loadSecrets(environment);
            const groups = withTheStack(podGroups(render(environment)));
            const toStart = groups.filter((group) => started.get(group.name) !== toYaml(group.objects) || [...group.secrets].some((name) => changedSecrets.has(name)));
            const gone = [...started.keys()].filter((name) => !groups.some((group) => group.name === name));
            for (const name of gone) {
                run("podman", ["pod", "rm", "--force", name], { capture: true });
                started.delete(name);
                console.log(`${name}: removed`);
            }
            if (toStart.length === 0) return;
            await start(toStart);
            remember(toStart);
            await waitHealthy(toStart, Number(process.env.usage_timeout ?? "900"));
        } catch (error) {
            console.error(error instanceof Failure ? error.message : error);
        }
    };
    for (const folder of ["config", "infrastructure", "modules"]) {
        watch(folder, { recursive: true }, (_event, file) => {
            if (!file || String(file).includes("upstream")) return;
            clearTimeout(timer);
            timer = setTimeout(apply, 500);
        });
    }
    console.log("Watching config, infrastructure and modules: a change restarts what it touches. Ctrl-C to stop watching; mise run down stops the stack.");
}

await task(async () => {
    if (run("podman", ["network", "exists", network], { accept: [0, 1] }).status !== 0) run("podman", ["network", "create", network], { capture: true });
    loadSecrets(environment);
    runProbes();
    const groups = withTheStack(podGroups(render(environment)));
    await start(groups);
    remember(groups);
    if (process.env.usage_once === "true") return await waitHealthy(groups, Number(process.env.usage_timeout ?? "900"));
    // Watching starts at once: what is not healthy yet is what you are about to change.
    watchChanges();
    await waitHealthy(groups, Number(process.env.usage_timeout ?? "900")).catch((error) => console.error(error instanceof Failure ? error.message : error));
});
