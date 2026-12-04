import { leftPad, readLines } from "../utils.mjs";

/**
 * 
 * @param {String} line 
 * @returns {Set<String>}
 */
function getColors(line){
    const colors = new Set();
    for (let i = 0; i < line.length; i++) {
        const color = line[i];
        if(color != "?"){
            colors.add(color);
        }
    }
    return colors;
}

/**
 * 
 * @param {String} instructions 
 * @param {String} line
 * @returns {boolean}
 */
function check(instructions, line){
    let attempt = instructions;
    while(attempt.length < line.length){
        attempt = attempt + instructions;
    }
    attempt = attempt.substring(0, line.length);
    for (let i = 0; i < line.length; i++) {
        if(line[i] !== '?' && attempt[i] !== line[i]){
            return false;
        }
    }
    return true;
}

function findShortest(line){
    const colors = Array.from(getColors(line));
    if(colors.length <= 1){
        return 1;
    }
    for(let l = colors.length; l <= line.length; l++){
        /**
         * TODO sketch:
         * start 'attempt' with all ?
         * move window over line, if line has non ? update attempt
         * if attempt and line missmatch, continue
         * if we make it to the end without missmatch, we found the min line (remaining ? are fine)
         */
    }
    console.error("no solution found, code buggy", line, colors);
    throw new Error("no solution found for line");
}

async function solve (file){
    let sum = 0;

    const lines = await readLines(file);

    // TODO concat instead of checking each line individualy (after checking better algo works using the lines)
    for(const line of lines){
        sum += findShortest(line);
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
await solve('./example2');
console.log('===')
await solve('./input');