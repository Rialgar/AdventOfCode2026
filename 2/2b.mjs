import { readFile } from "fs/promises";

const wayPointOrder = 'roygbv';
const l = wayPointOrder.length;

function getDist(pos, target){
    const nextPos = wayPointOrder.indexOf(target);
    const delta = (nextPos + l - pos) % l;
    return delta === 0 ? l : delta;
}

async function solve (program){
    let counts = {}

    for(let i = 0; i < program.length; i++){
        const count = counts[program[i]] ?? 0;
        counts[program[i]] = count + 1;
    }

    let curPos = 0;
    let sum = 0;
    while(Object.keys(counts).length > 0){
        let bestTarget;
        let maxDist = 0;
        for(const target of Object.keys(counts)){
            const dist = getDist(curPos, target);
            if(dist > maxDist){
                maxDist = dist;
                bestTarget = target;
            }
        }
        //console.log(bestTarget, counts[bestTarget], maxDist);

        sum += maxDist + (counts[bestTarget] - 1) * l;
        delete counts[bestTarget];
        curPos = wayPointOrder.indexOf(bestTarget);
    }

    console.log(`Solution for ${program} is: `, sum);
}

await solve('rybryb');
await solve('vrvbvg');
await solve('groovyyoyo');
await solve('roygbvroygbvroygbv');
console.log('===')
await solve('ogovovbbvooobbvorgogbgvrovgogvgvrgvggvrgvbrbvvgroooooooovvgrvgvggoboobgggobrvgooogggoogobbvogggobvovoggvgogvrogrogobbboggvogooggogobogvggbvgovoobgvggoooobrrrorovggoorgogggooovooogvbvgrgrgrobovrgvggbbborgvgbvogovvogvvvvogvvrorbgvbvvgbrvrgobvbvvoogvbvvvvrovrggvbvobgovgogovovbbggrrggvvvggggggovgbrgoogbrrgoooorvgvgbgorrogobbobrgvbogovgogrgvgovrovogvovgoorobrovbbgoggvvgorvoorogggooogovrbroogobrovvgggrobrvvoogrvgoogvgoggoobogovvggvvbogbgboooogrogoovogrovgoggogvbovogvooobvggggrobgovrgggovogogggobggbovrobrgovobggvgrvovobgvvbgvrvbvoovogvogobvgrgovogvooggbovobvggvorrgvrgovogrvbgogvvbbrbovrrovgvgbovggrbgrgborgbvovoobovgboogroogrvrgobogrbvoovggoogvoovvovgbovgogobgvvvrbgbgrvgoooovorvvbbrrroobogogvbvgbvooggrgvvggvrvrorbvgvooggrbbrogbovvbgoggovvgobobrbvgvoboggbgogovgoobvvgooooobovoobvgrbgroggorovvgoggogvororvggbrrbbvrvorogoorvrgorbrvrgrgboovvoroorrvrrgogooogvvgbvgogorrggbgogobgboooogrvovbvoooggvvrgobroogovvrgoggvrgoooogroovogrbvgoobggggobgvgovgvovbvgorgobgvrggbgboggooorvvoobobvggbgogorbvvrvovgggrg');