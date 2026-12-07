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
        type: 'offset'
    },
    {
        exp: IS_BETWEEN_EXP,
        funcBuilder: () => {
            return ({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
        },
        argsBuilder: match => [match[2], match[3]],
        type: 'center'
    },
]

async function solve(file) {
    const lines = await readLines(file);

    const calculations = {};
    for (const line of lines) {
        for (const parser of parsers) {
            const match = line.match(parser.exp);
            if (match) {
                calculations[match[1]] = {
                    name: match[1],
                    func: parser.funcBuilder(match),
                    args: parser.argsBuilder(match),
                    type: parser.type
                }
            }
        }
    }    

    const solutionStack = [
        calculations['SHOVEL']
    ];

    const unknowns = [
        ...calculations['SHOVEL'].args
    ];

    while (unknowns.length > 0) {
        const next = unknowns.shift();
        solutionStack.push(calculations[next]);
        unknowns.push(...calculations[next].args);
    }

    while (solutionStack.length > 0) {
        const next = solutionStack.pop();
        const args = next.args.map(a => calculations[a].value);
        next.value = next.func.apply(this, args);
    }

    const result = calculations['SHOVEL'].value;
    console.log(`Solution for ${file} is ${result.x},${result.y}`);
}

await solve('./example');
console.log('===')
await solve('./input');