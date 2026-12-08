import { readFile } from "fs/promises";
import { reverse } from "../utils.mjs";

function getLetter(seed, index) {
    let idx = index;
    while (idx > seed.length) {
        const n = Math.ceil((Math.sqrt(1 + 8 * (idx - seed.length)) - 1) / 2);
        const lPrev = (n - 1) * n / 2;
        const dist = idx - (seed.length + lPrev);
        idx = n + n - dist;
    }
    return seed[idx - 1];
}

async function solve(file) {
    const { seed, start: startOffset, length } = JSON.parse(await readFile(file));
    const start = startOffset + 100000000000000;

    const password = [];
    for (let i = 0; i < length; i++) {
        password.push(getLetter(seed, start + i));
    }
    console.log(`Solution for ${file} is: `, password.join(''));
}

await solve('./example.json');
console.log('===')
await solve('./input.json');