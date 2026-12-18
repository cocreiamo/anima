#!/usr/bin/env node
//MISE description="Give a secret a new random value, which nobody sees: mise run secrets:generate <module> <service> <key>"
//USAGE arg "<module>" help="As in config/<environment>/secrets/<module>.sops.yaml"
//USAGE arg "<service>"
//USAGE arg "<key>"
//USAGE flag "--environment <environment>" default="local"
//USAGE flag "--bytes <bytes>" default="32" help="How many random bytes"
//USAGE flag "--hex" help="Write them in hexadecimal, as some programs want (LibreChat's creds-key is 32 bytes, creds-iv 16; MongoDB's keyfile takes no - or _)"
// To rotate a password, generate it again: mise run dev loads it and restarts the services of the module.
import { randomBytes } from "node:crypto";
import { task } from "../../lib/stack.ts";
import { setSecret } from "../../lib/secrets.ts";

await task(() => {
    const bytes = randomBytes(Number(process.env.usage_bytes ?? "32"));
    const value = process.env.usage_hex === "true" ? bytes.toString("hex") : bytes.toString("base64url");
    setSecret(process.env.usage_environment ?? "local", process.env.usage_module!, process.env.usage_service!, process.env.usage_key!, value);
});
