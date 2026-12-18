#!/usr/bin/env node
//MISE description="Create your age key, which opens the secrets of config/, only if you have none"
// It stays on your computer, in ~/.config/sops/age/keys.txt: keep a copy in your password manager. Its public half goes in
// .sops.yaml, by a pull request, so that the secrets are encrypted for you too.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const key = process.env.SOPS_AGE_KEY_FILE ?? join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "sops", "age", "keys.txt");
if (!existsSync(key)) {
    mkdirSync(dirname(key), { recursive: true, mode: 0o700 });
    if (spawnSync("age-keygen", ["-o", key], { stdio: "inherit" }).status !== 0) process.exit(1);
}
const publicKey = spawnSync("age-keygen", ["-y", key], { encoding: "utf8" });
if (publicKey.status !== 0) process.exit(1);
console.log(`Your key: ${key}\nIts public half, for .sops.yaml: ${publicKey.stdout.trim()}`);
