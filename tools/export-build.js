/* node tools/export-build.js <folder>: walls, windows, doors, new floorings, lights, fans, plants, stairs and the show home */
const fs = require('fs'), H = require('../src/home.js'), F = require('../src/floors.js'), B = require('../src/build.js'), D = require('../src/decor.js'), S = require('../src/house.js'), out = process.argv[2];
for (const d of ['walls', 'windows', 'doors', 'floors', 'items', 'roofs', 'house']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
const put = (n, s) => { const b = s.match(/viewBox="([^"]+)"/)[1].split(' '); fs.writeFileSync(`${out}/${n}.svg`, s.replace('<svg ', `<svg width="${b[2]}" height="${b[3]}" `)); };
for (const w of Object.values(B.WALLS)) w.colors.forEach((c, i) => put(`walls/${w.id}-${i + 1}`, B.wallSvg(w.id, { c })));
for (const [dir, set] of [['windows', B.WINDOWS], ['doors', B.DOORS]]) for (const a of Object.values(set)) a.colors.forEach((c, i) => { put(`${dir}/${a.id}-${i + 1}`, B.openSvg(a.id, { c })); if (a.state) put(`${dir}/${a.id}-${i + 1}-open`, B.openSvg(a.id, { c, on: true })); });
for (const id in F.F) put(`floors/${id}`, F.svg(id));
for (const id of D.NEW) { const a = H.A[id]; a.colors.forEach((c, i) => { put(`items/${id}-${i + 1}`, H.svg(id, { c })); if (a.state) put(`items/${id}-${i + 1}-on`, H.svg(id, { c, on: true })); }); }
for (const id in S.ROOFS) S.ROOFC.forEach((c, i) => put(`roofs/${id}-${i + 1}`, S.roofSvg(id, c)));
const home = S.sample(); for (const night of [false, true]) for (const [v, n] of [[0, 'ground-floor'], [1, 'first-floor'], [2, 'second-floor'], ['out', 'outside']]) put(`house/${n}${night ? '-evening' : ''}`, S.svg(home, v, { night }));
