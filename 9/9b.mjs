import { initMap, readMap } from "../utils.mjs";

function deduceLocally(board, x, y, loops) {
    if (board.get(x, y).data !== '.') {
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

    const sumMust = mustLeft + mustRight + mustTop + mustBottom;

    if (sumMust === 2) {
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
    }

    let canLeft = mustLeft || left === '.';
    let canRight = mustRight || right === '.';
    let canTop = mustTop || top === '.';
    let canBottom = mustBottom || bottom === '.';

    let sum = canLeft + canRight + canTop + canBottom;

    if (sum > 2 && sumMust === 1 && loops.size > 1) {
        const loopA = loops.getConnectingLoop(x, y, board);

        canLeft = mustLeft || canLeft && loops.getConnectingLoop(x - 1, y, board) !== loopA;
        canRight = mustRight || canRight && loops.getConnectingLoop(x + 1, y, board) !== loopA;
        canTop = mustTop || canTop && loops.getConnectingLoop(x, y - 1, board) !== loopA;
        canBottom = mustBottom || canBottom && loops.getConnectingLoop(x, y + 1, board) !== loopA;

        sum = canLeft + canRight + canTop + canBottom;
    }

    if (sum < 2) {
        board.set(x, y, '#');
        return true;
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

class Loops {
    nextId = 1;
    byLoopId = {};
    byCoords;

    constructor(width, height) {
        this.byCoords = initMap(width, height);
    }

    connect({ x, y, data }, board) {
        if (data === '.' || data === "#") {
            return;
        }
        if (this.byCoords.get(x, y).data) {
            throw new Error('connecting already connected cell, which I did not account for');
        }
        let idA, idB;
        switch (data) {
            case '|':
                idA = this.byCoords.get(x, y - 1).data;
                idB = this.byCoords.get(x, y + 1).data;
                break;
            case '-':
                idA = this.byCoords.get(x - 1, y).data;
                idB = this.byCoords.get(x + 1, y).data;
                break;
            case 'F':
                idA = this.byCoords.get(x + 1, y).data;
                idB = this.byCoords.get(x, y + 1).data;
                break;
            case '7':
                idA = this.byCoords.get(x - 1, y).data;
                idB = this.byCoords.get(x, y + 1).data;
                break;
            case 'L':
                idA = this.byCoords.get(x, y - 1).data;
                idB = this.byCoords.get(x + 1, y).data;
                break;
            case 'J':
                idA = this.byCoords.get(x, y - 1).data;
                idB = this.byCoords.get(x - 1, y).data;
                break;
        }

        if (!idA && !idB) {
            this.byCoords.set(x, y, this.nextId);
            this.byLoopId[this.nextId] = [{ x, y }];
            this.nextId += 1;
            return;
        }

        if (!idA) {
            this.byCoords.set(x, y, idB);
            this.byLoopId[idB].push({ x, y });
            return;
        }

        if (!idB) {
            this.byCoords.set(x, y, idA);
            this.byLoopId[idA].push({ x, y });
            return;
        }

        if (idA === idB) {
            if (this.size > 1) {
                board.printPart(x - 2, y - 2, 5, 5);
                console.log(x, y, data);
                throw new Error('prematurely connecting loop to itself');
            }
            this.byCoords.set(x, y, idA);
            this.byLoopId[idA].push({ x, y });
            return;
        }

        const newId = Math.min(idA, idB);
        const lostId = Math.max(idA, idB);

        for (const coords of this.byLoopId[lostId]) {
            this.byCoords.set(coords, newId);
        }
        this.byLoopId[newId].push(...this.byLoopId[lostId]);
        delete this.byLoopId[lostId];

        this.byCoords.set(x, y, newId);
        this.byLoopId[newId].push({ x, y });
    }

    get size() {
        return Object.keys(this.byLoopId).length;
    }

    getConnectingLoop(x, y, board) {
        const self = this.byCoords.get(x, y).data;
        if (self) {
            console.log("weird", x, y);
            return self;
        }

        const top = board.get(x, y - 1).data;
        if (top === '|' || top === 'F' || top === '7') {
            return this.byCoords.get(x, y - 1).data;
        }

        const bottom = board.get(x, y + 1).data;
        if (bottom === '|' || bottom === 'L' || bottom === 'J') {
            return this.byCoords.get(x, y + 1).data;
        }

        const left = board.get(x - 1, y).data;
        if (left === '-' || left === 'F' || left === 'L') {
            return this.byCoords.get(x - 1, y).data;
        }

        const right = board.get(x + 1, y).data;
        if (right === '-' || right === 'J' || right === '7') {
            return this.byCoords.get(x + 1, y).data;
        }
    }
}

async function solve(file) {
    const board = await readMap(file, v => v ?? '#');
    const loops = new Loops(board.width, board.height);
    for (const cell of board.iterate()) {
        loops.connect(cell, board);
    }


    let found = true;
    while (found) {
        found = false;
        for (const cell of board.iterate()) {
            const foundNow = deduceLocally(board, cell.x, cell.y, loops);
            if (foundNow) {
                loops.connect(cell, board);
                found = true;
            }
        }
    };

    console.log(loops.size);

    const baseTimes = {
        '|': 2,
        '-': 3,
        'F': 5,
        '7': 7,
        'L': 11,
        'J': 13
    }

    let sum = 0;

    for (const { x, y, data } of board.iterate()) {
        const baseTime = baseTimes[data] ?? 0;
        const positionFactor = 1 + y + 1000 * x;
        sum += baseTime * positionFactor;
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example');
console.log('===')
await solve('./example2');
console.log('===')
await solve('./input');