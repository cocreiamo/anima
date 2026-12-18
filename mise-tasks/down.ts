#!/usr/bin/env node
//MISE description="Stop the stack and forget its secrets; the data stays in its volumes"
//USAGE flag "--environment <environment>" default="local" help="The folder of config/ whose secrets to forget"
import { modules, run, secrets, stack, task } from "../lib/stack.ts";

await task(() => {
    const environment = process.env.usage_environment ?? "local";
    for (const service of [...stack.services].reverse()) {
        if (run("podman", ["pod", "exists", service.name], { accept: [0, 1] }).status === 0) run("podman", ["kube", "down", service.file], { capture: true });
    }
    // Podman keeps secrets in a file: they do not outlive the stack.
    for (const module of modules(environment)) {
        for (const service of Object.keys(secrets(environment, module))) run("podman", ["secret", "rm", "--ignore", service], { capture: true });
    }
    console.log("Stopped. The data is still in the volumes: podman volume ls.");
});
