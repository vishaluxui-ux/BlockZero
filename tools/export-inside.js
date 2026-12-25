/* node tools/export-inside.js <folder>: the inside of every place (day and evening), its fittings and every flooring */
const fs = require('fs'), P = require('../src/places.js'), I = require('../src/interiors.js'), H = require('../src/home.js'), F = require('../src/floors.js'), out = process.argv[2];
for (const d of ['rooms', 'items', 'floors']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
const size = b => [b[2], b[3]];
for (const id in P.PLACES) for (const night of [false, true]) fs.writeFileSync(`${out}/rooms/${id}${night ? '-evening' : ''}.svg`, I.svg(id, { night, size: size(I.bounds(id)) }));
for (const id of P.ITEMS) fs.writeFileSync(`${out}/items/${id}.svg`, H.svg(id, { size: size(H.bounds(id)) }));
for (const id in F.F) fs.writeFileSync(`${out}/floors/${id}.svg`, F.svg(id, { size: [444, 258] }));
