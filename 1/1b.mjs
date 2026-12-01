import { readLines } from "../utils.mjs";

async function solve (file){
    const lines = await readLines(file);
    
    const counts = lines.reduce((c, line) => {
        c[line] = (c[line] ?? 0) + 1;
        return c;
    }, {});

    const countsArr = Object.entries(counts);
    countsArr.sort((a, b) => a[1] - b[1]);

    console.log(`Solution for ${file} is: `, countsArr[0][0]*countsArr[1][0]*countsArr[2][0]);
}

await solve('./example');
console.log('===')
await solve('./input');