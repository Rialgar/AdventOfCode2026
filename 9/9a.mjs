import { readMap } from "../utils.mjs";

function deduceLocally(board, x, y) {
    if(board.get(x, y).data !== '.'){
        return false;
    }

    const left = board.get(x - 1, y).data;
    const right = board.get(x + 1, y).data;
    const top = board.get(x, y - 1).data;
    const bottom = board.get(x, y + 1).data;

    const mustLeft = left === 'F' || left === 'L' || left === '-';
    const mustRight = right === '7' || right === 'J' || right === '-';
    const mustTop = top === '7' || top === 'F' || top === '|';
    const mustBottom = bottom === 'J' || bottom === 'L' || bottom === '|';

    if (mustLeft) {
        if (mustTop) {
            board.set(x, y, 'J');
            return true;
        }
        if (mustBottom) {
            board.set(x, y, '7');
            return true;
        }
        if (mustRight) {
            board.set(x, y, '-');
            return true;
        }
    } else if (mustRight) {
        if (mustTop) {
            board.set(x, y, 'L');
            return true;
        }
        if (mustBottom) {
            board.set(x, y, 'F');
            return true;
        }
    } else if (mustTop && mustBottom) {
        board.set(x, y, '|');
        return true;
    }

    const canLeft = mustLeft || left === '.';
    const canRight = mustRight || right === '.';
    const canTop = mustTop || top === '.';
    const canBottom = mustBottom || bottom === '.';

    const sum = canLeft + canRight + canTop + canBottom;
    if (sum < 2) {
        // not doing anything here for now, since that is not in the description for part 1
    } else if (sum === 2) {
        if (canLeft) {
            if (canTop) {
                board.set(x, y, 'J');
                return true;
            }
            if (canBottom) {
                board.set(x, y, '7');
                return true;
            }
            if (canRight) {
                board.set(x, y, '-');
                return true;
            }
        } else if (canRight) {
            if (canTop) {
                board.set(x, y, 'L');
                return true;
            }
            if (canBottom) {
                board.set(x, y, 'F');
                return true;
            }
        } else if (canTop && canBottom) {
            board.set(x, y, '|');
            return true;
        }
    }

    return false;
}

async function solve(file) {
    const board = await readMap(file, v => v ?? '#');

    let found = true;
    while (found){
        found = false;
        for(const cell of board.iterate()){
            // separate line to force sideEffect
            const foundNow = deduceLocally(board, cell.x, cell.y);
            found |= foundNow;
        }
    };

    const baseTimes = {
        '|': 2,
        '-': 3,
        'F': 5,
        '7': 7,
        'L': 11,
        'J': 13
    }

    let sum = 0;

    for(const {x, y, data} of board.iterate()){        
        const baseTime = baseTimes[data] ?? 0;
        const positionFactor = 1 + y + 1000*x;
        sum += baseTime * positionFactor;
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
console.log('===')
await solve('./example2');
console.log('===')
await solve('./input');