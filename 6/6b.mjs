import { add2D, readLines, rotateClockwise, sub2D } from "../utils.mjs";

const additionalInfo = {
    './example': {
        knownCoords: [
            { x: 11, y: 20 },
            { x: 10, y: 22 },
            { x: 12, y: 20 }
        ],
        targetID: 7
    },
    './input': {
        knownCoords: [
            { x: 47, y: 30 },
            { x: 29, y: 59 },
            { x: 56, y: 35 }
        ],
        targetID: 2026
    }
}

function resetCoords(lights) {
    for (const light of lights) {
        if(light){
            light.coords = undefined;
        }
    }
}

function calculateCoords(lights, start, startN) {
    start.coords = { x: 0, y: 0 };
    const otherN = Array.from(start.neighbours).find(n => n !== startN);
    lights[startN].coords = { x: 1, y: 0 };
    lights[otherN].coords = { x: 0, y: 1 };
    let nextDiag = new Set();
    lights[startN].neighbours.forEach(n => n !== start.id && nextDiag.add(lights[n]));
    lights[otherN].neighbours.forEach(n => n !== start.id && nextDiag.add(lights[n]));
    while (nextDiag.size > 0) {
        const currentDiag = nextDiag;
        nextDiag = new Set();
        for (const light of currentDiag) {
            const neighbours = Array.from(light.neighbours).map(n => lights[n]);
            const positioned = neighbours.filter(l => l.coords !== undefined);

            if (positioned.length === 1) {
                if (positioned[0].coords.x === 0) {
                    light.coords = { x: 0, y: positioned[0].coords.y + 1 }
                } else if (positioned[0].coords.y === 0) {
                    light.coords = { x: positioned[0].coords.x + 1, y: 0 }
                } else {
                    console.error(currentDiag, light, neighbours, positioned);
                    throw new Error(`coord code is buggy, single positioned neighbour is at ${JSON.stringify(positioned[0].coords)}`);
                }
            } else if (positioned.length === 2) {
                light.coords = {
                    x: Math.max(positioned[0].coords.x, positioned[1].coords.x),
                    y: Math.max(positioned[0].coords.y, positioned[1].coords.y)
                }
            } else {
                console.error(currentDiag, light, neighbours, positioned);
                throw new Error(`coord code is buggy, positioned neighbour count is ${positioned.length}`);
            }

            neighbours.filter(l => l.coords === undefined).forEach(l => nextDiag.add(l));
        }
    }

}

function checkOrientationAndMove(lights, knownCoords) {
    const delta = knownCoords.map((known, index) => sub2D(known, lights[index+1].coords));
    if(
        delta[0].x === delta[1].x && 
        delta[0].y === delta[1].y &&

        delta[0].x === delta[2].x && 
        delta[0].y === delta[2].y && 

        delta[1].x === delta[2].x && 
        delta[1].y === delta[2].y
    ){
        for(const light of lights){
            if(light){
                light.coords = add2D(light.coords, delta[0]);
            }
        }
        return true;
    }
    return false;
}

async function solve(file) {
    const lines = await readLines(file);
    const lights = new Array();

    for (const line of lines) {
        const [l, c] = line.split('-');
        const light = parseInt(l, 10);
        const connections = c.split(',').map(co => parseInt(co, 10));

        if (!lights[light]) {
            lights[light] = { id: light, coords: undefined, neighbours: new Set() };
        }
        for (const connection of connections) {
            if (!lights[connection]) {
                lights[connection] = { id: connection, coords: undefined, neighbours: new Set() };
            }
            lights[connection].neighbours.add(light);
            lights[light].neighbours.add(connection);
        }
    }

    const { knownCoords, targetID } = additionalInfo[file];

    const corners = []
    for (const light of lights) {
        if (light === undefined) continue;

        if (light.neighbours.size === 2) {
            corners.push(light);
        }
    }

    for (const start of corners) {
        for (const startN of start.neighbours) {
            calculateCoords(lights, start, startN);
            if (checkOrientationAndMove(lights, knownCoords)) {
                console.log(`Solution for ${file} is: `, lights[targetID].coords);
                return;
            }
            resetCoords(lights);
        }
    }

    console.error(`no solution found for ${file}, code is buggy`);
}

await solve('./example');
console.log('===')
await solve('./input');