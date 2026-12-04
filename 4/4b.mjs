import { leftPad, readLines } from "../utils.mjs";

/**
 * 
 * @param {String} line 
 * @returns {Set<String>}
 */
function getColors(line) {
    const colors = new Set();
    for (let i = 0; i < line.length; i++) {
        const color = line[i];
        if (color != "?") {
            colors.add(color);
        }
    }
    return colors;
}

function findShortest(line) {
    const colors = Array.from(getColors(line));
    if (colors.length <= 1) {
        return 1;
    }
    lengthLoop: for (let l = colors.length; l <= line.length; l++) {
        /**
         * TODO sketch:
         * start 'attempt' with all ?
         * move window over line, if line has non ? update attempt
         * if attempt and line missmatch, continue
         * if we make it to the end without missmatch, we found the min line (remaining ? are fine)
         */
        let attempt = (new Array(l)).fill('?');
        for (let windowStart = 0; windowStart < line.length; windowStart += l) {
            for (let i = 0; i < l && windowStart + i < line.length; i++) {
                const target = line[windowStart + i];
                if (target !== '?') {
                    const current = attempt[i];
                    switch (current) {
                        case '?':
                            attempt[i] = target;
                        case target:
                            break;
                        default:
                            continue lengthLoop;
                    }
                }
            }
        }
        return l;
    }
    console.error("no solution found, code buggy", line, colors);
    throw new Error("no solution found for line");
}

async function solve(file) {
    let sum = 0;

    const lines = await readLines(file);
    const line = lines.join('');

    sum += findShortest(line);

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
await solve('./example2');
console.log('===')
await solve('./input');