#!/usr/bin/env node
//MISE description="Set a secret from what you pipe in (or type, hidden): mise run secrets:set <module> <service> <key>"
//USAGE arg "<module>" help="As in config/<environment>/secrets/<module>.sops.yaml"
//USAGE arg "<service>"
//USAGE arg "<key>"
//USAGE flag "--environment <environment>" default="local"
// The value never appears in a command line, a log or an answer: an agent can set a secret without reading it.
import { createInterface } from "node:readline";
import { Failure, task } from "../../lib/stack.ts";
import { setSecret } from "../../lib/secrets.ts";

async function read(): Promise<string> {
    if (!process.stdin.isTTY) {
        let text = "";
        for await (const chunk of process.stdin) text += chunk;
        return text.replace(/\r?\n$/, "");
    }
    const prompt = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    process.stdout.write("Value (hidden): ");
    (prompt as unknown as { _writeToOutput: () => void })._writeToOutput = () => {};
    const value = await new Promise<string>((resolve) => prompt.question("", resolve));
    prompt.close();
    process.stdout.write("\n");
    return value;
}

await task(async () => {
    const value = await read();
    if (!value) throw new Failure("No value: pipe it in, or type it");
    setSecret(process.env.usage_environment ?? "local", process.env.usage_module!, process.env.usage_service!, process.env.usage_key!, value);
});
