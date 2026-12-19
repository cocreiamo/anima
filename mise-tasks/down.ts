#!/usr/bin/env node
//MISE description="Stop the stack and forget its secrets; the data stays in its volumes"
//USAGE flag "--environment <environment>" default="local" help="The folder of config/ whose stack to stop"
import { modules, podGroups, render, run, secrets, task } from "../lib/stack.ts";

await task(() => {
    const environment = process.env.usage_environment ?? "local";
    for (const group of podGroups(render(environment))) {
        if (run("podman", ["pod", "exists", group.name], { accept: [0, 1] }).status === 0) run("podman", ["pod", "rm", "--force", "--time", "10", group.name], { capture: true });
    }
    // Podman keeps secrets in a file: they do not outlive the stack.
    for (const module of modules(environment)) {
        for (const service of Object.keys(secrets(environment, module))) run("podman", ["secret", "rm", "--ignore", service], { capture: true });
    }
    console.log("Stopped. The data is still in the volumes: podman volume ls.");
});
