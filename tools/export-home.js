/* node tools/export-home.js <folder>: every home item (each colour, off and on) and every furnished room */
const fs = require('fs'), H = require('../src/home.js'), I = require('../src/interiors.js'), out = process.argv[2];
for (const d of ['items', 'rooms']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
for (const a of Object.values(H.A)) { const b = H.bounds(a.id), size = [b[2], b[3]]; a.colors.forEach((c, i) => { const n = `${out}/items/${a.id}-${i + 1}`; fs.writeFileSync(n + '.svg', H.svg(a.id, { c, size })); if (a.state) fs.writeFileSync(n + '-on.svg', H.svg(a.id, { c, on: true, size })); if (a.turn) fs.writeFileSync(n + '-back.svg', H.svg(a.id, { c, back: true, size })); }); }
for (const id in I.ROOMS) for (const night of [false, true]) { const b = I.bounds(id); fs.writeFileSync(`${out}/rooms/${id}${night ? '-evening' : ''}.svg`, I.svg(id, { night, size: [b[2], b[3]] })); }
