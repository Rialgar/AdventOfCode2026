import { copyMap, readMap } from "../utils.mjs";

async function solve(file) {
    let sum = 0;

    const forrestMap = await readMap(file);

    for (let y1 = 0; y1 < forrestMap.height - 1; y1++) {
        for (let x1 = 0; x1 < forrestMap.width - 1; x1++) {
            if (forrestMap.get(x1, y1).data !== '#') {
                continue;
            }
            for (let y2 = y1; y2 < forrestMap.height; y2++) {
                for (let x2 = x1 + 1; x2 < forrestMap.width; x2++) {
                    if(forrestMap.get(x2,y2).data !== "#"){
                        continue;
                    }
                    const y3 = y1 + (x2-x1);
                    const x3 = x1 - (y2-y1);

                    const y4 = y3 + y2-y1;
                    const x4 = x3 + x2-x1;

                    if(forrestMap.get(x3,y3).data === "#" && forrestMap.get(x4,y4).data === "#"){
                        sum += 1;
                    }
                }
            }
        }
    }

    console.log(`Solution for ${file} is: `, sum);
}

await solve('./example1');
await solve('./example3');
console.log('===')
await solve('./input');