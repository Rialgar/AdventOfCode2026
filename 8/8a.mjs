import { readFile } from "fs/promises";
import { reverse } from "../utils.mjs";

async function solve(file) {
    const { seed, start, length } = JSON.parse(await readFile(file));

    let word = seed;
    let n = 1;
    while (word.length < start + length - 1) {
        const snippet = word.substring(n - 1, n - 1 + n);
        word = word + reverse(snippet);
        n += 1;
    }

    const result = word.substring(start - 1, start - 1 + length);

    console.log(`Solution for ${file} is: `, result);
}

await solve('./example.json');
console.log('===')
await solve('./input.json');