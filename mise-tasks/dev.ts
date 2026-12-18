#!/usr/bin/env node
//MISE description="Start the whole stack as on the server, with the configuration of this computer, and restart what you change"
//USAGE flag "--environment <environment>" default="local" help="The folder of config/ to use"
//USAGE flag "--once" help="Start it and end, without watching"
// It watches the YAML of each service, config/<environment>/ and its secrets: a change restarts only the services it
// touches. The code in upstream/ is not watched: Copybara replaces it, we do not write there.
import { existsSync, watch } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { configFile, Failure, manifests, modules, ports, run, secrets, secretsFile, servicesOf, stack, task, type Service } from "../lib/stack.ts";

const environment = process.env.usage_environment ?? "local";

function loadSecrets(module: string) {
    run("podman", ["kube", "play", "--replace", "-"], { input: manifests(secrets(environment, module)), capture: true });
    console.log(`secrets of ${module}: loaded`);
}

function start(service: Service) {
    const args = ["kube", "play", "--replace", "--network", stack.network];
    if (existsSync(configFile(environment, service.module))) args.push("--configmap", configFile(environment, service.module));
    for (const port of ports(environment)[service.name] ?? []) args.push("--publish", port);
    run("podman", [...args, service.file], { capture: true });
    if (!service.job) return console.log(`${service.name}: started`);
    // A job runs to its end: its result decides whether the rest can start.
    const containers = run("podman", ["ps", "-a", "--filter", `pod=${service.name}`, "--format", "{{.Names}}"], { capture: true }).output.split("\n").filter((name) => name && !name.endsWith("-infra"));
    for (const container of containers) {
        const status = run("podman", ["wait", container], { capture: true }).output.trim();
        run("podman", ["logs", container]);
        if (status !== "0") throw new Failure(`${service.name}: ${container} ended with ${status}`);
    }
}

function startAll() {
    if (run("podman", ["network", "exists", stack.network], { accept: [0, 1] }).status !== 0) run("podman", ["network", "create", stack.network], { capture: true });
    for (const module of modules(environment)) loadSecrets(module);
    for (const service of servicesOf(environment)) start(service);
}

/** What a changed file touches: the secrets to load again and the services to restart, in the order of the stack. */
function touched(path: string): { secrets: string[]; services: Service[] } {
    if (path === "infrastructure/stack.json" || path === join("config", environment, "ports.json")) return { secrets: modules(environment), services: servicesOf(environment) };
    const module = modules(environment).find((each) => path === secretsFile(environment, each));
    if (module) return { secrets: [module], services: servicesOf(environment).filter((each) => each.module === module || each.name === "postgres-databases") };
    const configured = servicesOf(environment).filter((each) => path === configFile(environment, each.module));
    if (configured.length > 0) return { secrets: [], services: configured };
    return { secrets: [], services: servicesOf(environment).filter((each) => path === each.file) };
}

function watchChanges() {
    const folders = new Set([join("config", environment), "infrastructure", ...servicesOf(environment).map((each) => dirname(each.file))]);
    const changed = new Set<string>();
    let timer: NodeJS.Timeout | undefined;
    const apply = () => {
        const work = [...changed].map(touched);
        changed.clear();
        const toLoad = new Set(work.flatMap((each) => each.secrets));
        const toStart = new Set(work.flatMap((each) => each.services.map((service) => service.name)));
        try {
            for (const module of toLoad) loadSecrets(module);
            for (const service of servicesOf(environment).filter((each) => toStart.has(each.name))) start(service);
        } catch (error) {
            console.error(error instanceof Failure ? error.message : error);
        }
    };
    for (const folder of folders) {
        watch(folder, { recursive: folder.startsWith("config") }, (_event, file) => {
            if (!file) return;
            changed.add(normalize(join(folder, String(file))));
            clearTimeout(timer);
            timer = setTimeout(apply, 500);
        });
    }
    console.log(`Watching ${[...folders].join(", ")}: a change restarts what it touches. Ctrl-C to stop watching; mise run down stops the stack.`);
}

await task(() => {
    startAll();
    if (process.env.usage_once !== "true") watchChanges();
});
