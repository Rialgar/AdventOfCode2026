import { readFile } from "fs/promises";

/**
 * 
 * @param {string} input
 * @returns {function(number): number}
 */
function parseOperation(input) {
    const opString = input.substring(1, input.length - 1);

    if (opString === 'oct') {
        return num => parseInt(num.toString(8), 10);
    }

    if (opString === 'bksp') {
        return num => Math.floor(num / 10);
    }

    if (opString.length === 4 && opString[1] === '-' && opString[2] === '>') {
        const n1 = opString[0];
        const n2 = opString[3];
        return num => parseInt(num.toString(10).replaceAll(n1, n2), 10);
    }

    if (opString.length === 2 && opString[0] === '*') {
        const n1 = parseInt(opString[1]);
        return num => num * n1;
    }

    if (opString.length === 2 && opString[0] === '/') {
        const n1 = parseInt(opString[1]);
        return num => Math.floor(num / n1);
    }

    if (opString.length === 1) {
        const n1 = parseInt(opString[0]);
        return num => num * 10 + n1;
    }

    throw new Error(`Unkown Operation: ${input}`);
}

async function solve(file) {
    let sum = 0;

    const line = await readFile(file, "utf-8");
    const operations = line.split(' ').map(parseOperation);

    const possible = new Set();
    possible.add(0);
    let newest = [0];

    for (let i = 0; i < 3; i++) {
        const toCheck = newest;
        newest = [];
        for (const num of toCheck) {
            for (const op of operations) {
                const result = op(num);
                if (!possible.has(result)) {
                    possible.add(result);
                    newest.push(result);
                    sum += result;
                }
            }
        }
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
console.log('===')
await solve('./input');