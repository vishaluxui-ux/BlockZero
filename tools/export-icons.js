/* node tools/export-icons.js <folder>: every UI icon as SVG, with the cream sticker edge and (in plain/) without it */
const fs = require('fs'), I = require('../play/js/icons.js'), out = process.argv[2];
fs.mkdirSync(`${out}/plain`, { recursive: true });
for (const id in I.ART) { fs.writeFileSync(`${out}/${id}.svg`, I.svg(id, { size: 128 })); fs.writeFileSync(`${out}/plain/${id}.svg`, I.svg(id, { size: 128, edge: false })); }
for (const id in I.GLYPH) fs.writeFileSync(`${out}/plain/line-${id}.svg`, I.glyph(id, 24));
