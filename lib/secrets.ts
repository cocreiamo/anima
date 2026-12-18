import { existsSync } from "node:fs";
import { Failure, run, secretsFile } from "./stack.ts";

const NAME = /^[a-z0-9][a-z0-9-]*$/;

/** Writes one value into the encrypted file of the module, through stdin, so that no command line holds it. */
export function setSecret(environment: string, module: string, service: string, key: string, value: string) {
    for (const [what, name] of Object.entries({ module, service, key })) if (!NAME.test(name)) throw new Failure(`The ${what} is written in lower case, digits and dashes: ${name}`);
    const file = secretsFile(environment, module);
    if (!existsSync(file)) throw new Failure(`${file} does not exist: a new module begins with mise run secrets:edit ${module} --environment ${environment}`);
    run("sops", ["set", "--value-stdin", file, `["${service}"]["${key}"]`], { input: JSON.stringify(value), capture: true });
    console.log(`${module} ${service} ${key}: set`);
}
