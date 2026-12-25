/* BlockZero house: a plain-data model of a home with up to three floors, and the drawing of it.
   House.level(h, k) draws floor k cut open (0 ground, 1 first, 2 second) on top of the floors below it;
   House.outside(h) draws the whole house with its roof and garden. Everything in h can be changed and saved as JSON:
   h = { w, d, floors, ext, roof, ground, garden: [item], levels: [{ layout, sx, sy, rooms: [{ name, floor, L, R }], openings: [opening], items: [item] }] }
   item = { uid, id, x, y, flip, back, on, c }   (on a wall: side 'R' or 'L', u along it, z up)
   opening = { uid, id, side, u, z, on, c, dress, dc }   (side R, L: back walls; FL, FR: front walls, seen from outside) */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room, Town = node ? require('./town.js') : root.Town, Home = node ? require('./home.js') : root.Home, Floors = node ? require('./floors.js') : root.Floors, Build = node ? require('./build.js') : root.Build, Decor = node ? require('./decor.js') : root.Decor;
const { line, dk, lt, INK } = C.lib, { iso, box, P, L, face } = R, { FL, FR, FT, flat, keep, person, flatRoof, gable, CREAM } = Town.kit, { rod } = Home.kit, A = Home.A;
const H = 300, RISE = Decor.RISE, LOW = 62, LAWN = 4, NAMES = ['Ground floor', '1st floor', '2nd floor'];
C.PRESETS.forEach((p, i) => { A['person-' + i] = { id: 'person-' + i, name: p.name, group: 'People', w: .4, d: .4, h: 150, colors: ['#f0c8a8'], person: 1, draw: ({ back }) => person({ ...p, carry: false, bag: 'none' }, .2, .2, 0, { dir: back ? 'NE' : 'SW' }) }; });

const move = (x, y, z, s) => `<g transform="translate(${Math.round((x - y) * 700) / 10} ${Math.round(((x + y) * 35 - z) * 10) / 10})">${s}</g>`;
const isLight = a => a.group === 'Lights', lit = (i, night) => i.on ?? (isLight(A[i.id]) && !!night);
/* art is kept once drawn, so that moving things about stays quick */
const kept = new Map();
function art(i, night) {
  const a = A[i.id], c = i.c || a.colors[0], on = lit(i, night), k = [i.id, c, +on, +!!i.flip, +!!i.back, night].join('|');
  if (!kept.has(k)) { if (kept.size > 600) kept.clear(); kept.set(k, Home.asset(i.id, { c, on, flip: i.flip, back: i.back, night })); } return kept.get(k);
}
const size = i => { const a = A[i.id]; return i.flip ? [a.d, a.w] : [a.w, a.d]; };
const onWall = i => { const a = A[i.id]; return !!a.wall && !a.air; };

/* ---- rooms ---- */
const LAYOUTS = { one: 'One big room', side: 'Two rooms', front: 'Front and back', three: 'Three rooms', four: 'Four rooms' };
function rects(l, w, d) { const { sx, sy } = l; return { one: [[0, 0, w, d]], side: [[0, 0, sx, d], [sx, 0, w, d]], front: [[0, 0, w, sy], [0, sy, w, d]], three: [[0, 0, sx, d], [sx, 0, w, sy], [sx, sy, w, d]], four: [[0, 0, sx, sy], [sx, 0, w, sy], [0, sy, sx, d], [sx, sy, w, d]] }[l.layout]; }
const cuts = (l, w, d) => { const { sx, sy } = l; return { one: [], side: [['x', sx, 0, d]], front: [['y', sy, 0, w]], three: [['x', sx, 0, sy], ['x', sx, sy, d], ['y', sy, sx, w]], four: [['x', sx, 0, sy], ['x', sx, sy, d], ['y', sy, 0, sx], ['y', sy, sx, w]] }[l.layout]; };
const roomAt = (l, w, d, x, y) => Math.max(0, rects(l, w, d).findIndex(r => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]));
const wallBase = f => Build.WALLS[f.id].base(f.c || Build.WALLS[f.id].colors[0]);
/* inner walls are cut low so that every room can be seen; each has a doorway in the middle */
function innerWalls(l, w, d) {
  const out = [], t = .07, G = .65;
  for (const [ax, at, a, b] of cuts(l, w, d)) {
    const m = (a + b) / 2, rm = ax === 'x' ? roomAt(l, w, d, at + .1, m) : roomAt(l, w, d, m, at + .1), c = wallBase(l.rooms[rm][ax === 'x' ? 'L' : 'R']);
    for (const [p, q] of b - a >= 2 ? [[a, m - G], [m + G, b]] : [[a, b]]) { const r = ax === 'x' ? { x0: at - t, y0: p, x1: at + t, y1: q } : { x0: p, y0: at - t, x1: q, y1: at + t }; out.push({ ...r, draw: () => box(r.x0, r.y0, 0, r.x1 - r.x0, r.y1 - r.y0, LOW, c, { t: CREAM }) }); }
  }
  return out;
}

/* ---- one floor, cut open ---- */
const shellOf = (h, k, night, grid) => {
  const l = h.levels[k], { w, d } = h, rs = rects(l, w, d), pR = Build.plane('R', w, d), pL = Build.plane('L', w, d); pR.lvl = pL.lvl = k;
  let s = face(FL(0, w, -24, 0, d), '#cfae94') + face(FR(0, d, -24, 0, w), '#b48f7e');
  rs.forEach((r, i) => { const id = l.rooms[i].floor, rw = r[2] - r[0], rd = r[3] - r[1], c = Floors.F[id].c; s += `<g data-floor="${i}">${move(r[0], r[1], 0, face(FT(0, 0, rw, rd), c, { in: Floors.draw(id, rw, rd) + (r[0] ? '' : flat(FT(0, 0, .3, rd), INK, .1)) + (r[1] ? '' : flat(FT(0, 0, rw, .22), INK, .07)) + (night ? pool(rw / 2, rd / 2, Math.min(rw, rd) * 62) : '') }))}</g>`; });
  if (grid) { let g = ''; for (let x = 1; x < w; x++) g += L([x, 0], [x, d]); for (let y = 1; y < d; y++) g += L([0, y], [w, y]); s += keep(`<g pointer-events="none">${flat(g, 'none').replace('/>', ` stroke="${INK}" stroke-width="4.500" opacity=".22"/>`)}${flat(g, 'none').replace('/>', ' stroke="#fffaf0" stroke-width="2.200" opacity=".85"/>')}</g>`); }
  rs.forEach((r, i) => { if (!r[0]) s += `<g data-wall="${i}L">${Build.paintWall(pL, r[1], r[3], H, l.rooms[i].L)}</g>`; }); rs.forEach((r, i) => { if (!r[1]) s += `<g data-wall="${i}R">${Build.paintWall(pR, r[0], r[2], H, l.rooms[i].R)}</g>`; });
  s += face(P([-.2, -.2, H], [w, -.2, H], [w, 0, H], [0, 0, H], [0, d, H], [-.2, d, H]), CREAM) + face(FL(-.2, 0, -24, H, d), dk(CREAM, .06)) + face(FR(-.2, 0, -24, H, w), dk(CREAM, .16));
  for (const o of l.openings) if (o.side.length === 1) s += `<g data-op="${o.uid}">${Build.opening(o.side === 'R' ? pR : pL, o)}</g>`;
  return s;
};
const pool = (x, y, r) => { const p = iso(x, y); return keep(`<radialGradient id="pool"><stop offset="0" stop-color="#fff3c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r}" ry="${r / 2}" fill="url(#pool)"/>`); };
const wells = (h, k) => k ? h.levels[k - 1].items.filter(i => A[i.id].stairs) : [];
/* the opening in the floor where stairs come up, with a rail round it */
const well = (i, n) => { const [w, d] = size(i), id = `well${i.uid}`; return Town.run(() => face(FT(i.x, i.y, i.x + w, i.y + d), '#7a6270', { in: flat(P([i.x, i.y, 0], [i.x + w, i.y, 0], [i.x + w, i.y, -24], [i.x, i.y, -24]), '#e3cdb8') + flat(P([i.x, i.y, 0], [i.x, i.y + d, 0], [i.x, i.y + d, -24], [i.x, i.y, -24]), '#c9ab98') }), n) + `<clipPath id="${id}"><path d="${FT(i.x, i.y, i.x + w, i.y + d)}"/></clipPath><g clip-path="url(#${id})">${move(i.x, i.y, -RISE, art(i, n))}</g>` + Town.run(() => line(FT(i.x, i.y, i.x + w, i.y + d), INK, 2.6), n); };
const rails = i => { const [w, d] = size(i), x1 = i.x + w, y1 = i.y + d, a = A[i.id], c = CREAM, run = (p, q) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .42)), at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return rod(Array.from({ length: n + 1 }, (_, j) => L([...at(j / n), 0], [...at(j / n), 58])).join(''), c, 2.6) + rod(L([...p, 60], [...q, 60]), c, 5); }, spiral = a.w === a.d, front = { x0: i.x, y0: y1, x1, y1: y1 + .06, draw: () => run([i.x, y1], [x1, y1]) }, side = { x0: x1, y0: i.y, x1: x1 + .06, y1, draw: () => run([x1, i.y], [x1, y1]) }; return spiral ? [side] : [front, side]; };

/* things on the floor, drawn from the back to the front */
function stack(list, night) {
  let s = ''; const all = [...list].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0);
  while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .1 && q.y0 < p.y1) || (q.y1 <= p.y0 + .1 && q.x0 < p.x1)))); if (k < 0) k = 0; s += all.splice(k, 1)[0].draw(); }
  return s;
}
/* what a small thing stands on: the table, shelf or counter under its middle */
const base = (i, items) => { if (!A[i.id].small) return null; const [w, d] = size(i), x = i.x + w / 2, y = i.y + d / 2; return items.find(q => { if (q === i || !Decor.TOPS[q.id]) return false; const [a, b] = size(q); return x > q.x && x < q.x + a && y > q.y && y < q.y + b; }) || null; };
const tagged = (i, z, night) => `<g data-uid="${i.uid}">${move(i.x, i.y, z, art(i, night))}</g>`;
const boxesOf = (items, night) => { const floor = items.filter(i => { const a = A[i.id]; return !onWall(i) && !a.air && !a.flat; }), up = new Map(floor.map(i => [i, base(i, floor)])); return floor.filter(i => !up.get(i)).map(i => { const [w, d] = size(i); return { x0: i.x, y0: i.y, x1: i.x + w, y1: i.y + d, draw: () => tagged(i, 0, night) + floor.filter(q => up.get(q) === i).sort((a, b) => a.x + a.y - b.x - b.y).map(q => tagged(q, Decor.TOPS[i.id], night)).join('') }; }); };
const wallPos = i => i.side === 'L' ? { ...i, x: 0, y: i.u, flip: 1 } : { ...i, x: i.u, y: 0, flip: 0 };

function level(h, k, o = {}) {
  const n = o.night ? 2 : 0, l = h.levels[k], { w, d } = h; let s = '';
  if (!o.bare) { const g = Floors.F[h.ground]; s += Town.run(() => move(0, 0, -24 - k * RISE, face(P([-1, -1, 0], [w + 1, -1, 0], [w + 1, d + 1, 0], [-1, d + 1, 0]), g.c, { in: move(-1, -1, 0, Floors.draw(h.ground, w + 2, d + 2)) })), o.night ? 3 : 0); for (let j = 0; j < k; j++) s += move(0, 0, -(k - j) * RISE, facade(h, j, o.night)); }
  s += `<g data-level="${k}">` + Town.run(() => shellOf(h, k, o.night, o.grid), n);
  s += l.items.filter(onWall).map(i => tagged(Object.assign(wallPos(i)), i.z, n)).join('');
  s += wells(h, k).map(i => well(i, n)).join('');
  s += l.items.filter(i => A[i.id].flat).map(i => tagged(i, 0, n)).join('');
  const parts = [...innerWalls(l, w, d), ...wells(h, k).flatMap(rails)].map(p => ({ ...p, draw: () => Town.run(p.draw, n) }));
  s += stack([...parts, ...boxesOf(l.items, n)]) + l.items.filter(i => A[i.id].air).map(i => tagged(i, A[i.id].z, n)).join('');
  return s + '</g>';
}

/* ---- the outside ---- */
function facade(h, k, night) {
  const { w, d } = h, l = h.levels[k];
  return Town.run(() => {
    const side = p => { const at = Build.plane(p, w, d), len = p === 'FL' ? w : d; at.lvl = k; let s = `<g data-ext="${p}">${Build.paintWall(at, 0, len, H, h.ext, false) + (k ? '' : face(Build.Q(at, 0, len, 0, 22), Build.tone(at, '#cbbdb8'), { w: 2.2 })) + face(Build.Q(at, 0, len, -24, 0), Build.tone(at, CREAM), { w: 2.2 })}</g>`; for (const o of l.openings) if (o.side === p) s += `<g data-op="${o.uid}">${Build.opening(at, o)}</g>`; return s; };
    const porch = p => l.openings.filter(o => o.side === p && k && Build.isDoor(o)).map(o => balcony(Object.assign(Build.plane(p, w, d), { lvl: k }), o)).join('');
    return side('FL') + side('FR') + porch('FL') + porch('FR');
  }, night ? 1 : 0);
}
const balcony = (at, o) => { const a = o.u - .35, b = o.u + Build.spec(o).w + .35, D = .95, n = Math.round((b - a) / .24), v = (u, q) => L(at(u, 0, q), at(u, 56, q)); return `<g data-op="${o.uid}">${Build.slab(at, a, b, -16, 0, D, CREAM) + rod(L(at(a, 56, 0), at(a, 56, D), at(b, 56, D), at(b, 56, 0)) + v(a, .32) + v(a, .64) + v(b, .32) + v(b, .64) + Array.from({ length: n + 1 }, (_, i) => v(a + (b - a) * i / n, D)).join(''), '#8d8790', 2.6)}</g>`; };
function hip(w, d, z, rh, c) {
  const k = .32, e = [w + k, d + k, z - 16], f = [w + k, -k, z - 16], g = [-k, d + k, z - 16], m = Math.min(w, d) / 2, a = w > d ? [m, d / 2, z + rh] : [w / 2, m, z + rh], b = w > d ? [w - m, d / 2, z + rh] : [w / 2, d - m, z + rh], mixp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), dn = (p, q = 9) => [p[0], p[1], p[2] - q];
  const rows = (p, q, r, s) => line([1, 2, 3, 4, 5, 6, 7].map(i => L(mixp(p, r, i / 8), mixp(q, s, i / 8))).join(''), dk(c, .3), 1.8), left = w > d ? [g, e, b, a] : [g, e, b, b], right = w > d ? [e, f, b, b] : [e, f, a, b];
  return face(P(...right), dk(c, .16), { in: rows(right[0], right[1], right[3], right[2]) }) + face(P(...left), c, { in: rows(left[0], left[1], left[3], left[2]) }) + face(P(g, e, dn(e), dn(g)), dk(c, .22)) + face(P(e, f, dn(f), dn(e)), dk(c, .34));
}
const ROOFS = {
  gable: { name: 'Pointed tile roof', draw: (w, d, c, h) => box(w * .22, d * .25, H + 60, .7, .6, 170, '#d3a08c') + gable(w, d, H, d * 27, c, wallBase(h.ext)) },
  hip: { name: 'Four-sided roof', draw: (w, d, c) => hip(w, d, H, d * 25, c) },
  flat: { name: 'Flat terrace', draw: (w, d, c) => flatRoof(w, d, H, box(.7, .7, H, 1.5, 1.2, 62, '#d8d0cc') + box(.5, .5, H + 62, 1.9, 1.6, 8, c), c) },
  garden: { name: 'Roof garden', draw: (w, d, c) => flatRoof(w, d, H, box(.5, .5, H, 2.2, .9, 20, c, { t: '#8a6a5c' }) + [['rose-bush', 1.1, .4], ['mango-tree', 3.3, .8], ['garden-set', w - 3.4, d - 3.4], ['topiary-ball', w - 1.4, 1], ['topiary-ball', 1, d - 1.6]].map(q => move(q[1], q[2], H + (q[0] === 'rose-bush' ? 20 : 0), A[q[0]].draw({ c: A[q[0]].colors[0] }))).join(''), c, '#b7cb97') },
}, ROOFC = ['#c97f6c', '#7f93a8', '#8fa57f', '#a98a86', '#e0b070', '#f3ead9'];
function outside(h, o = {}) {
  const { w, d } = h, n = o.night ? 3 : 0, top = h.floors - 1, g = Floors.F[h.ground], W = w + LAWN + 1, D = d + LAWN + 1;
  let s = Town.run(() => {
    let p = ''; for (const q of h.levels[0].openings) if (q.side[0] === 'F' && Build.isDoor(q)) { const m = q.u + Build.spec(q).w / 2, a = q.side === 'FL' ? [m - .65, d, 1.3, LAWN] : [w, m - .65, LAWN, 1.3]; p += move(a[0], a[1], 0, face(FT(0, 0, a[2], a[3]), Floors.F.cobble.c, { w: 2.2, in: Floors.draw('cobble', a[2], a[3]) })); }
    return move(0, 0, -24, face(FL(-1, w + LAWN, -26, 0, d + LAWN), dk(g.c, .25)) + face(FR(-1, d + LAWN, -26, 0, w + LAWN), dk(g.c, .38)) + `<g data-ground="1">${face(FT(-1, -1, w + LAWN, d + LAWN), g.c, { in: move(-1, -1, 0, Floors.draw(h.ground, W, D)) + p })}</g>`);
  }, n);
  s += move(0, 0, -24, h.garden.filter(i => A[i.id].flat).map(i => tagged(i, 0, n)).join(''));
  for (let j = 0; j <= top; j++) s += move(0, 0, j * RISE, facade(h, j, o.night));
  const roof = ROOFS[h.roof.id]; s += move(0, 0, top * RISE, `<g data-roof="1">${Town.run(() => roof.draw(w, d, h.roof.c, h), o.night ? 1 : 0)}</g>`);
  return s + move(0, 0, -24, stack(boxesOf(h.garden, n)));
}
/* where a garden thing may stand: on the lawn in front of or beside the house */
function onLawn(h, i) { const [a, b] = size(i); let x = Math.max(0, Math.min(h.w + LAWN - a, i.x)), y = Math.max(0, Math.min(h.d + LAWN - b, i.y)); if (x < h.w + .1 && y < h.d + .1) { if (h.w - x < h.d - y) x = h.w + .15; else y = h.d + .15; } return { x: Math.min(x, h.w + LAWN - a), y: Math.min(y, h.d + LAWN - b) }; }

const levelBox = h => [600 - h.d * 70 - 50, 330 - H - 60, (h.w + h.d) * 70 + 100, (h.w + h.d) * 35 + H + 130];
const outBox = h => { const up = (h.floors - 1) * RISE + H + h.d * 14 + 90; return [600 - (h.d + LAWN) * 70 - 40, 330 - up, (h.w + h.d + 2 * LAWN) * 70 + 80, up + (h.w + h.d + 2 * LAWN) * 35 + 90]; };
const wrap = (b, s, sz) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}"${sz ? ` width="${sz[0]}" height="${sz[1]}"` : ''}>${s}</svg>`;
const svg = (h, view, o = {}) => view === 'out' ? wrap(outBox(h), outside(h, o), o.size) : wrap(levelBox(h), level(h, view, { bare: true, ...o }), o.size);
const roofSvg = (id, c, o = {}) => wrap([600 - 4 * 70 - 40, 330 - H - 150, 9 * 70 + 80, 9 * 35 + 210], Town.run(() => ROOFS[id].draw(5, 4, c, { ext: { id: 'paint', c: '#f3e3c4' } }), o.night), o.size);

/* ---- starting homes ---- */
const wallOf = (id, c) => ({ id, c }), rm = (name, floor, L, R) => ({ name, floor, L: wallOf(...L), R: wallOf(...(R || L)) });
let last = 0; const uid = () => `n${++last}${Math.random().toString(36).slice(2, 6)}`;
const things = list => list.map(([id, x, y, o]) => { const i = { uid: uid(), id, ...o }; if (onWall(i)) { i.side = i.side || 'R'; i.u = i.side === 'R' ? x : y; i.z ??= A[id].z ?? 150; } else { i.x = x; i.y = y; } return i; });
const gaps = list => list.map(([side, u, id, o]) => ({ uid: uid(), id, side, u, z: Build.spec({ id }).z, ...o }));
const cr = ['paint', '#f3ebe0'], E = () => ({ rooms: [rm('Room 1', 'wood', cr), rm('Room 2', 'wood', cr), rm('Room 3', 'wood', cr), rm('Room 4', 'wood', cr)], openings: [], items: [] });
function empty() { return { v: 1, w: 10, d: 8, floors: 3, ext: wallOf('paint', '#f3e3c4'), roof: { id: 'gable', c: ROOFC[0] }, ground: 'grass', garden: [], levels: [0, 1, 2].map(() => ({ layout: 'one', sx: 5.5, sy: 4, ...E() })) }; }
function sample() {
  const h = empty(), F = { flip: 1 }, M = '#a7cdc7', TE = '#5f9b98', PK = '#e0a3a8', YE = '#eec27e', OAK = '#e0b48f', DK = '#96694a', WH = '#f8f3ec';
  h.ext = wallOf('paint', '#f1d5cb'); h.levels[0].layout = 'three'; h.levels[1].layout = 'three'; h.levels[2].layout = 'side'; h.levels[1].sy = 4.5;
  Object.assign(h.levels[0], { rooms: [rm('Living room', 'herringbone', ['wainscot', '#8dbdb8']), rm('Kitchen', 'check-sage', ['half-tile', M]), rm('Dining room', 'athangudi', ['paint', '#f3e3c4']), rm('Room 4', 'wood', cr)],
    openings: gaps([['R', .5, 'glazed', { c: TE }], ['R', 8.05, 'single', { dress: 'slats', dc: WH }], ['L', 5.2, 'arched', { dress: 'curtains', dc: YE }], ['FL', 3.9, 'carved'], ['FL', 1.1, 'double', { c: '#fbf0df' }], ['FL', 7.3, 'flower-box'], ['FR', .9, 'grille'], ['FR', 4.6, 'picture']]),
    items: things([['stairs-wood', 0, 1.2, { ...F, c: OAK }], ['tv-oled', 2.3, 0, { on: true }], ['tv-unit', 2.35, .05, { c: DK }], ['succulent', 2.45, .15, { c: PK }], ['fiddle-leaf', 4.75, .1, { c: WH }], ['rug-long', 1.9, 3.1, { c: '#c26f62' }], ['sofa-3', .1, 4.9, { ...F, c: TE }], ['coffee-round', 2.1, 5.4, { c: DK }], ['lamp-arc', 1.5, 7.3, {}], ['armchair', 3.9, 3.2, { c: YE }], ['chandelier', 2.6, 4, {}], ['monstera', 4.6, 7.2, { c: M }], ['person-0', 3.6, 1.9, {}],
      ['fridge-french', 5.65, .05, { c: '#c9d1d6' }], ['cooker', 6.95, .02, { on: true, c: WH }], ['sink', 7.88, 0, { c: M }], ['counter-drawers', 9.1, 0, { c: M }], ['herbs', 9.25, .3, { c: WH }], ['hood', 6.95, 0, { on: true }], ['bar-stool', 8, 2.5, {}],
      ['dining-6', 6.4, 5.3, {}], ['chair-dining', 6.6, 4.7, { c: TE }], ['chair-dining', 8.1, 4.7, { c: TE }], ['chair-dining', 6.6, 6.55, { c: TE, back: 1 }], ['chair-dining', 8.1, 6.55, { c: TE, back: 1 }], ['basket-light', 7.3, 5.5, {}], ['snake-plant', 9.3, 7.3, { c: YE }]]) });
  Object.assign(h.levels[1], { rooms: [rm('Study and landing', 'chevron', ['leafy', '#e6ecd8']), rm('Bedroom', 'carpet-pink', ['floral', '#ddd2e4']), rm('Bathroom', 'hex', ['subway', M]), rm('Room 4', 'wood', cr)],
    openings: gaps([['L', 5.3, 'loft', {}], ['R', 7.2, 'round', { z: 190 }], ['FL', 1.2, 'shutters', { on: true }], ['FL', 4.1, 'french'], ['FL', 7.5, 'shutters', { on: true }], ['FR', 1, 'shutters', { on: true }], ['FR', 5, 'arched']]),
    items: things([['stairs-open', 1.9, 0, { c: OAK }], ['desk', .02, 5.3, { ...F, c: OAK }], ['laptop', .12, 5.8, { ...F, on: true }], ['lamp-desk', .15, 5.38, {}], ['chair-office', 1, 5.6, { ...F, back: 1, c: YE }], ['rug-round', 2.5, 3.6, { c: M }], ['beanbag', 3, 4, { c: PK }], ['bookshelf', 0, 6.9, { ...F, c: DK }], ['fan-leaf', 2.2, 3.7, { on: true }], ['areca-palm', 4.7, 1.7, {}], ['person-1', 3.9, 6, {}],
      ['nightstand', 5.7, .1, { c: WH }], ['lamp-table', 5.8, .15, {}], ['bed-double', 6.35, .05, { c: '#a48db3' }], ['painting', 5.7, 0, { z: 165, c: WH }], ['wardrobe', 8.55, .05, { c: OAK }], ['globe-light', 7.7, 2.9, {}],
      ['bathtub', 5.9, 5, { c: PK, on: true }], ['toilet', 8.2, 4.7, {}], ['basin', 9, 4.7, { on: true }], ['fern', 9.3, 7.3, { c: WH }], ['rug-round', 6.6, 5.9, { c: M }]]) });
  Object.assign(h.levels[2], { rooms: [rm('Plant lounge', 'terrazzo', ['brick', '#f1e7dc']), rm('Kids room', 'check-pink', ['clouds', '#bcd9e2']), rm('Room 3', 'wood', cr), rm('Room 4', 'wood', cr)],
    openings: gaps([['L', 2.6, 'picture', {}], ['R', 7.6, 'double', { dress: 'curtains', dc: YE }], ['FL', 1.5, 'arched', { z: 55 }], ['FL', 4.5, 'round', { z: 95 }], ['FL', 7.3, 'arched', { z: 55 }], ['FR', 1.3, 'round'], ['FR', 5, 'round']]),
    items: things([['green-wall', .15, 0, { z: 110 }], ['plant-shelf', 0, .5, { side: 'L', z: 190 }], ['hanging-pothos', 1, 6.4, {}], ['hanging-spider', 2.4, 1.9, {}], ['chair-rocking', 2.7, 4.4, { c: DK }], ['rug-round', 1.8, 3.8, { c: YE }], ['bird-paradise', .2, 5.8, { c: TE }], ['monstera', .3, 6.9, { c: WH }], ['cactus', 1.2, 7.2, { c: PK }], ['side-table', 1.5, 4.4, { c: OAK }], ['bonsai', 1.55, 4.45, { c: M }], ['paper-lantern', 2.4, 4.4, {}], ['fan-tower', 4.6, 1.6, { c: WH }],
      ['bed-bunk', 5.7, .05, { c: YE }], ['kids-table', 7.4, 3.2, { c: M }], ['shoe-rack', 8.9, .05, { c: WH }], ['lamp-mushroom', 9.1, .05, {}], ['fairy-lights', 7.2, 0, { z: 238 }], ['rug-long', 6.6, 5.4, { c: '#7fa3bf' }], ['beanbag', 6, 6.2, { c: PK }], ['fan-light', 7.4, 3.6, { on: true }], ['person-3', 8.4, 5.6, {}]]) });
  h.garden = things([['mango-tree', 11.6, 1, {}], ['rose-bush', .3, 8.4, { c: PK }], ['hydrangea', 1.7, 8.4, {}], ['garden-post', 3.2, 9.2, {}], ['garden-post', 6.2, 9.2, {}], ['marigolds', 6.9, 8.3, {}], ['sunflowers', 8.7, 8.3, {}], ['garden-set', .8, 9.9, {}], ['veg-patch', 11.6, 6.6, {}], ['tulsi-planter', 7.4, 10.4, {}], ['bougainvillea', 10.3, 3.2, F], ['banana-plant', 11.9, 3.6, {}], ['lotus-bowl', 9.4, 10.2, {}], ['lavender', 11.2, 9.4, {}], ['string-posts', 10.4, 11, {}]]);
  return h;
}
const api = { H, RISE, LAWN, NAMES, LAYOUTS, ROOFS, ROOFC, rects, roomAt, size, onWall, lit, base, level, outside, onLawn, levelBox, outBox, svg, roofSvg, empty, sample, uid, parts: { shellOf, innerWalls, boxesOf, wallPos, tagged, art } };
if (node) module.exports = api; else root.House = api;
})(typeof window !== 'undefined' ? window : globalThis);
