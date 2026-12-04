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

/**
 * 
 * @param {Array<String>} colors 
 * @param {number} length
 */
function* generateAttempts(colors, length){
    const base = colors.length;
    const max = Math.pow(base, length);    
    for(let current = 0; current < max; current++){
        let currentString = leftPad(current.toString(base), length, '0');
        for(let digit = 0; digit < base; digit++){
            currentString = currentString.replaceAll(digit.toString(base), colors[digit]);
        }
        yield currentString;
    }

}

function findShortest(line){
    const colors = Array.from(getColors(line));
    if(colors.length <= 1){
        return 1;
    }
    for(let l = colors.length; l <= line.length; l++){
        for(const attempt of generateAttempts(colors, l)){            
            if(check(attempt, line)){                
                return l;
            }
        }
    }
    console.error("no solution found, code buggy", line, colors);
    throw new Error("no solution found for line");
}

async function solve (file){
    let sum = 0;

    const lines = await readLines(file);

    for(const line of lines){
        sum += findShortest(line);
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
console.log('===')
await solve('./input');