#!/usr/bin/env node
//MISE description="Back up the stack now, to the S3 outside the server that config/<environment>/backup.yaml names"
//USAGE flag "--environment <environment>" default="local" help="The folder of config/ whose stack to back up"
// The same job that a systemd timer runs on the server: the databases dumped, the buckets mirrored, a restic snapshot.
import { Failure, podGroups, render, task } from "../lib/stack.ts";
import { loadSecrets, start, waitHealthy } from "../lib/pods.ts";

await task(async () => {
    const environment = process.env.usage_environment ?? "local";
    const backup = podGroups(render(environment)).find((group) => group.name === "backup");
    if (!backup) throw new Failure(`config/${environment} has no backup`);
    loadSecrets(environment);
    await start([backup]);
    await waitHealthy([backup], 3600);
});
