/* node tools/export-buildings.js <folder>: every shop, roof on and off, day and evening */
const fs = require('fs'), B = require('../src/building.js'), out = process.argv[2];
for (const k in B.SHOPS) for (const inside of [false, true]) for (const night of [false, true]) { const s = B.SHOPS[k]; fs.writeFileSync(`${out}/${k}-${inside ? 'inside' : 'roof'}-${night ? 'evening' : 'day'}.svg`, B.svg({ shop: k, sign: s.sign, wall: s.wall, trim: s.trim, inside, night })); }
