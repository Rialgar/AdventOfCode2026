import { readLines } from "../utils.mjs";

async function solve (file){
    const lines = await readLines(file);
    const lights = new Array();
    
    for(const line of lines){
        const [l, c] = line.split('-');
        const light = parseInt(l, 10);
        const connections = c.split(',').map(co => parseInt(co, 10));

        if(!lights[light]){
            lights[light] = {id: light, toCorner: undefined, neighbours: new Set()};
        }
        for (const connection of connections){
            if(!lights[connection]){
                lights[connection] = {id: connection, toCorner: undefined, neighbours: new Set()};
            }
            lights[connection].neighbours.add(light);
            lights[light].neighbours.add(connection);
        }
    }

    let next = new Set();
    for(const light of lights){
        if(light === undefined) continue;

        if(light.neighbours.size === 2){
            light.toCorner = 0;
            light.neighbours.forEach(n => next.add(lights[n]));
        }
    }

    let dist = 0;
    let last = undefined;

    while(next.size > 0){
        const current = next;
        next = new Set();
        dist++;
        for(const light of current){
            light.toCorner = dist;
            light.neighbours.forEach(n => {
                const neighbour = lights[n];
                if(neighbour.toCorner === undefined){
                    next.add(neighbour);
                }
            });
            last = light;
        }
    }

    console.log(`Solution for ${file} is: `, last.id);
}

await solve('./example');
console.log('===')
await solve('./input');