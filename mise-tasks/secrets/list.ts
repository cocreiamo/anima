#!/usr/bin/env node
//MISE description="List the secrets of each module, service and key, and whether each has a value; never the values"
//USAGE flag "--environment <environment>" default="local"
import { modules, secrets, task } from "../../lib/stack.ts";

await task(() => {
    const environment = process.env.usage_environment ?? "local";
    for (const module of modules(environment)) {
        for (const [service, data] of Object.entries(secrets(environment, module))) {
            for (const [key, value] of Object.entries(data)) console.log(`${module} ${service} ${key}: ${value ? "set" : "empty"}`);
        }
    }
});
