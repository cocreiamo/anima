#!/usr/bin/env node
//MISE description="Write the Pods of an environment, one file each with what it names, into .build/<environment>/"
//USAGE flag "--environment <environment>" default="production"
// What the playbook of infrastructure/server gives the server: a YAML per Pod, which a Quadlet unit starts, and
// pods.json, which says which Pods are jobs, and when those on a schedule run.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { podGroups, render, task, toYaml } from "../lib/stack.ts";

await task(() => {
    const environment = process.env.usage_environment ?? "production";
    const folder = join(".build", environment);
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(join(folder, "pods"), { recursive: true });
    const groups = podGroups(render(environment));
    for (const group of groups) writeFileSync(join(folder, "pods", `${group.name}.yaml`), toYaml(group.objects) + "\n");
    writeFileSync(join(folder, "pods.json"), JSON.stringify(groups.map((group) => ({ name: group.name, job: group.job, ...(group.schedule ? { schedule: group.schedule } : {}) })), null, 2) + "\n");
    console.log(`${groups.length} Pods in ${folder}`);
});
