import { readLines } from "../utils.mjs";

const IS_AT_EXP = /([A-Z]+) is at ([0-9]+),([0-9]+)/;
const IS_FROM_EXP = /([A-Z]+) is ((?:\+|-)[0-9]+),((?:\+|-)[0-9]+) from ([A-Z]+)/;
const IS_BETWEEN_EXP = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/;

const parsers = [
    {
        exp: IS_AT_EXP,
        funcBuilder: match => {
            const x = parseInt(match[2]);
            const y = parseInt(match[3]);
            return () => ({ x, y });
        },
        argsBuilder: () => [],
        inversionsBuilder: () => [],
        type: 'const'
    },
    {
        exp: IS_FROM_EXP,
        funcBuilder: match => {
            const dx = parseInt(match[2]);
            const dy = parseInt(match[3]);
            return ({ x, y }) => ({ x: x + dx, y: y + dy });
        },
        argsBuilder: match => [match[4]],
        inversionsBuilder: match => {
            const dx = parseInt(match[2]);
            const dy = parseInt(match[3]);
            return [
                {
                    func: ({ x, y }) => ({ x: x - dx, y: y - dy }),
                    args: [match[1]],
                    type: 'offsetInverse'
                }
            ]
        },
        type: 'offset'
    },
    {
        exp: IS_BETWEEN_EXP,
        funcBuilder: () => {
            return ({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
        },
        argsBuilder: match => [match[2], match[3]],
        inversionsBuilder: match => {
            return [
                {
                    func: ({ x: cx, y: cy }, { x: x2, y: y2 }) => ({ x: 2 * cx - x2, y: 2 * cy - y2 }),
                    args: [match[1], match[3]],
                    type: 'centerInverse1'
                },
                {
                    func: ({ x: cx, y: cy }, { x: x1, y: y1 }) => ({ x: 2 * cx - x1, y: 2 * cy - y1 }),
                    args: [match[1], match[2]],
                    type: 'centerInverse2'
                }
            ]
        },
        type: 'center'
    },
]

async function solve(file) {
    const lines = await readLines(file);

    // TODO we are not unique forwards NOR backwards
    // so we need to build a proper graph to search
    // a simple map and stack won't cut it
    const calculations = {};
    for (const line of lines) {
        for (const parser of parsers) {
            const match = line.match(parser.exp);
            if (match) {
                calculations[match[1]] = {
                    name: match[1],
                    func: parser.funcBuilder(match),
                    args: parser.argsBuilder(match),
                    type: parser.type,
                    inversions: parser.inversionsBuilder(match)
                }
            }
        }
    }

    const solutionStack = [];

    const unknowns = [
        'X'
    ];

    const calcList = Object.values(calculations);

    while (unknowns.length > 0) {
        const next = unknowns.shift();
        if(calculations[next]){
            solutionStack.push(calculations[next]);
            unknowns.push(...calculations[next].args);
        } else {
            const matches = calcList.filter(calc => calc.args.some(a => a === next));
            if(matches.length !== 1){
                console.log('och nö!', next, matches);
                process.exit(1);
            }
            const calc = matches[0].inversions[matches[0].args.indexOf(next)];
            solutionStack.push(calc);
            unknowns.push(...calc.args);
        }
            
    }

    while (solutionStack.length > 0) {
        const next = solutionStack.pop();
        const args = next.args.map(a => calculations[a].value);
        next.value = next.func.apply(this, args);
    }

    const result = calculations['SHOVEL'].value;
    console.log(`Solution for ${file} is ${result.x},${result.y}`);
}

await solve('./input');