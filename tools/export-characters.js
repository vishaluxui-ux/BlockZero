/* Writes the SVG pack: node tools/export-characters.js <folder>. parts = one option per file on the shared 200x280 canvas; sprites = ready characters. */
const fs = require('fs'), path = require('path'), C = require('../src/chibi.js'), out = process.argv[2];
const L = { hair: ['hair-behind', 'hair-front', 'hair-back', 'hair-braids', 'hair-buns'], hat: ['hat'], glasses: ['glasses'], expr: ['face'], detail: ['face'], top: ['torso', 'hood', 'arm-far', 'arm-near'], bottom: ['bottom', 'bib', 'leg-far', 'leg-near'], shoes: ['leg-far', 'leg-near'], bag: ['bag', 'bag-strap'], career: ['apron', 'arm-far', 'arm-near'] };
const base = { ...C.DEFAULT, career: 'none', bag: 'none', hat: 'none' }; let n = 0;
const w = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); n++; };
for (const k in L) for (const [v] of C.OPT[k]) {
  if (v === 'none' || v === 'bald') continue;
  for (const dir of ['SE', 'NE']) { if (dir === 'NE' && ['expr', 'detail', 'glasses'].includes(k)) continue; w(`${out}/parts/${k}/${v}-${dir.toLowerCase()}.svg`, C.svg({ ...base, ...(k === 'top' || k === 'shoes' ? { bottom: 'shorts' } : {}), [k]: v }, { dir, only: L[k] })); }
}
for (const p of C.PRESETS) for (const dir of ['SE', 'SW', 'NE', 'NW']) {
  const b = `${out}/sprites/${p.name.toLowerCase()}/${dir.toLowerCase()}`; w(b + '-idle.svg', C.svg(p, { dir }));
  for (let i = 0; i < 8; i++) w(`${b}-walk-${i}.svg`, C.svg(p, { dir, walk: i / 8 }));
}
console.log(n, 'files');
