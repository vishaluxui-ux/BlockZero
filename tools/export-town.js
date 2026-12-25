/* node tools/export-town.js <folder>: every town asset, day and evening */
const fs = require('fs'), T = require('../src/town.js'), out = process.argv[2];
for (const id in T.A) for (const night of [false, true]) { const b = T.bounds(id); fs.writeFileSync(`${out}/${id}${night ? '-evening' : ''}.svg`, T.svg(id, { night, size: [b[2], b[3]] })); }
