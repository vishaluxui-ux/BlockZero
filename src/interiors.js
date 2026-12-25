/* Furnished rooms built from the home kit. Each room lists [item, x, y, options]; options: z (height on a wall),
   flip (stand against the left wall), c, on, back, top (things resting on it: [item, dx, dy, height, options]). */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room, Town = node ? require('./town.js') : root.Town, Home = node ? require('./home.js') : root.Home, Floors = node ? require('./floors.js') : root.Floors;
const { line, dk, lt, INK } = C.lib, { iso, P, L, face } = R, { FL, FR, FT, flat, person, glass, isNight, keep, CREAM } = Town.kit, H = 300;
/* soft light: a warm patch on the floor, and a strip light high on a wall with its glow below */
const pool = (x, y, r) => { const p = iso(x, y); return keep(`<radialGradient id="pool"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r}" ry="${r / 2}" fill="url(#pool)"/>`); };
function strips(side, len) {
  const n = Math.max(1, Math.round(len / 3)), Q = side === 'R' ? (a, b, c, d) => FL(a, b, c, d, 0) : (a, b, c, d) => FR(a, b, c, d, 0), on = isNight() === 2; let s = '';
  for (let i = 0; i < n; i++) { const m = (i + .5) * len / n, a = m - .7, b = m + .7, at = side === 'R' ? (u, z) => [u, 0, z] : (u, z) => [0, u, z]; if (on) s += keep([[.15, 235], [.3, 205], [.45, 175], [.6, 145], [.75, 115], [.9, 85]].map(q => flat(P(at(a, 276), at(b, 276), at(Math.min(len, b + q[0]), q[1]), at(Math.max(0, a - q[0]), q[1])), '#fff3d4', .1)).join('')); s += face(Q(a - .06, b + .06, 284, 291), '#b9b0b8', { w: 2 }) + (on ? keep(face(Q(a, b, 274, 285), '#fffbe6', { w: 2 })) : face(Q(a, b, 274, 285), '#fbf6ee', { w: 2 })); }
  return s;
}
function shell(w, d, o, flooring) {
  const own = flooring || o.flooring; if (own) o = { ...o, floor: Floors.F[own].c };
  let f = '', s = face(FL(0, w, -24, 0, d), dk(o.floor, .16)) + face(FR(0, d, -24, 0, w), dk(o.floor, .32)); const k = dk(o.floor, .13);
  if (own) f = Floors.draw(own, w, d);
  else if (o.tile) { for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) if ((x + y) % 2) f += flat(FT(x, y, Math.min(x + 1, w), Math.min(y + 1, d)), o.tile); for (let x = 1; x < w; x++) f += line(L([x, 0, 0], [x, d, 0]), k, 1.4); for (let y = 1; y < d; y++) f += line(L([0, y, 0], [w, y, 0]), k, 1.4); }
  else for (let i = 0; i < d * 2; i++) { if (i % 3 === 1) f += flat(FT(0, i / 2, w, i / 2 + .5), dk(o.floor, .05)); f += line(L([0, i / 2, 0], [w, i / 2, 0]), k, 1.6); for (let q = 0; q < 3; q++) { const x = (i * 1.7 + q * 3.1) % w; f += line(L([x, i / 2, 0], [x, i / 2 + .5, 0]), k, 1.6); } }
  s += face(FT(0, 0, w, d), o.floor, { in: f + flat(FT(0, 0, .3, d), INK, .12) + flat(FT(0, 0, w, .22), INK, .08) + (isNight() === 2 ? pool(w * .5, d * .5, Math.min(w, d) * 62) : '') });
  if (o.open) return s + o.open(w, d);
  let a = '', b = ''; if (o.stripe) { for (let i = 1; i < d * 2; i += 2) a += flat(FR(i / 2, i / 2 + .5, 0, H, 0), dk(o.a, .05)); for (let i = 1; i < w * 2; i += 2) b += flat(FL(i / 2, i / 2 + .5, 0, H, 0), dk(o.b, .04)); }
  if (o.wall) { a += flat(FR(0, d, 0, o.wallH || 130, 0), o.wall) + line(L([0, 0, o.wallH || 130], [0, d, o.wallH || 130]), INK, 2); b += flat(FL(0, w, 0, o.wallH || 130, 0), lt(o.wall, .25)) + line(L([0, 0, o.wallH || 130], [w, 0, o.wallH || 130]), INK, 2); if (o.tiles) for (let z = 32; z < (o.wallH || 130); z += 32) { a += line(L([0, 0, z], [0, d, z]), dk(o.wall, .12), 1.4); b += line(L([0, 0, z], [w, 0, z]), dk(o.wall, .08), 1.4); } if (o.tiles) { for (let i = .5; i < d; i += .5) a += line(L([0, i, 0], [0, i, o.wallH || 130]), dk(o.wall, .12), 1.4); for (let i = .5; i < w; i += .5) b += line(L([i, 0, 0], [i, 0, o.wallH || 130]), dk(o.wall, .08), 1.4); } }
  a += flat(FR(0, d, 0, 13, 0), CREAM) + line(L([0, 0, 13], [0, d, 13]), INK, 1.8); b += flat(FL(0, w, 0, 13, 0), CREAM) + line(L([0, 0, 13], [w, 0, 13]), INK, 1.8);
  s += face(FR(0, d, 0, H, 0), o.a, { in: a }) + face(FL(0, w, 0, H, 0), o.b, { in: b });
  s += face(P([-.2, -.2, H], [w, -.2, H], [w, 0, H], [0, 0, H], [0, d, H], [-.2, d, H]), CREAM) + face(FL(-.2, 0, -24, H, d), dk(CREAM, .06)) + face(FR(-.2, 0, -24, H, w), dk(CREAM, .16));
  if (!o.dark) s += strips('L', d) + strips('R', w);
  const pane = q => face(q(-.1, -.1, .1, .1), CREAM) + face(q(0, 0, 0, 0), isNight() ? '#4a5285' : glass(false), { in: isNight() ? q.stars : q.view });
  for (const [side, u1, u2, z1, z2, cur] of o.windows || []) {
    const at = side === 'R' ? (u, z) => [u, 0, z] : (u, z) => [0, u, z], q = (a1, b1, a2, b2) => P(at(u1 + a1, z1 + b1 * 90), at(u2 + a2, z1 + b1 * 90), at(u2 + a2, z2 + b2 * 90), at(u1 + a1, z2 + b2 * 90)), m = (u1 + u2) / 2;
    const c1 = iso(...at(u1 + .35, z1)), c2 = iso(...at(u2 - .3, z1)); q.view = `<ellipse cx="${c1[0]}" cy="${c1[1]}" rx="60" ry="34" fill="#a9c08a"/><ellipse cx="${c2[0]}" cy="${c2[1]}" rx="54" ry="40" fill="#8fae7c"/>` + flat(P(at(u1 + .15, z1), at(u1 + .45, z1), at(u1 + 1.05, z2), at(u1 + .75, z2)), '#ffffff', .35);
    q.stars = [[.2, .75], [.36, .4], [.66, .82], [.82, .5], [.58, .25]].map(t => { const p = iso(...at(u1 + (u2 - u1) * t[0], z1 + (z2 - z1) * t[1])); return `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#fff6d0"/>`; }).join('');
    s += isNight() ? keep(pane(q)) : pane(q); const bars = L(at(m, z1), at(m, z2)) + L(at(u1, (z1 + z2) / 2), at(u2, (z1 + z2) / 2)); s += line(bars, INK, 7) + line(bars, CREAM, 3);
    if (cur) { const cu = (x1, x2) => face(P(at(x1, z1 - 18), at(x2, z1 - 18), at(x2, z2 + 12), at(x1, z2 + 12)), cur, { w: 2.2, in: [.3, .6].map(t => line(L(at(x1 + (x2 - x1) * t, z1 - 18), at(x1 + (x2 - x1) * t, z2 + 12)), dk(cur, .15), 2)).join('') }); s += cu(u1 - .22, u1 + .22) + cu(u2 - .22, u2 + .22) + line(L(at(u1 - .35, z2 + 14), at(u2 + .35, z2 + 14)), INK, 7) + line(L(at(u1 - .35, z2 + 14), at(u2 + .35, z2 + 14)), '#96694a', 3); }
  }
  return s;
}
const W = '#fbf0df', RED = '#c26f62', YEL = '#eec27e', PINK = '#e0a3a8', MINT = '#a7cdc7', BLUE = '#7fa3bf', SAGE = '#a9b98a', TEAL = '#5f9b98', DARK = '#96694a', WHITE = '#f8f3ec', OAK = '#e0b48f', F = { flip: 1 };
const dine = (x, y, c) => [[x + .15, 0], [x + 1, 0], [x + 1.85, 0]].flatMap(p => [['chair-dining', p[0], y - .62, { c }], ['chair-dining', p[0], y + 1.24, { c, back: 1 }]]).concat([['chair-dining', x - .64, y + .3, { c, ...F }], ['chair-dining', x + 2.66, y + .3, { c, ...F, back: 1 }]]);
const ROOMS = {
  kitchen: { name: 'Kitchen and dining', w: 8, d: 7, shell: { floor: '#f1e4d4', tile: '#dfe3d6', a: '#dbe6d8', b: '#e9efdf', wall: '#f3e7da', wallH: 178, tiles: 1, windows: [['R', 2.75, 3.6, 140, 250]] }, items: [
    ['fridge-smart', .15, .03, { on: 1, c: '#c9d1d6' }], ['counter', 1.52, 0, { c: MINT, top: [['kettle', .1, .2, 85, { c: RED }], ['toaster', .48, .25, 85, { c: YEL, on: 1 }]] }], ['sink', 2.52, 0, { c: MINT }], ['cooker', 3.75, .02, { on: 1, c: WHITE }], ['counter-drawers', 4.68, 0, { c: MINT, top: [['microwave', 0, .1, 85, {}]] }], ['dishwasher', 5.5, 0, { c: WHITE }], ['counter', 6.32, 0, { c: MINT, top: [['mixer', .05, .2, 85, { c: RED }], ['rice-cooker', .5, .2, 85, {}]] }],
    ['wall-cabinet', 1.52, 0, { z: 192, c: MINT }], ['hood', 3.75, 0, { z: 180, on: 1 }], ['wall-cabinet', 4.72, 0, { z: 192, c: MINT }], ['wall-cabinet', 5.74, 0, { z: 192, c: MINT }], ['clock', 7.05, 0, { z: 200, c: RED }],
    ['fridge-double', 0, 1.7, { ...F, c: RED }], ['counter', 0, 2.7, { ...F, c: MINT, top: [['coffee-machine', .1, .2, 85, { ...F, on: 1 }]] }], ['counter-drawers', 0, 3.72, { ...F, c: MINT, top: [['air-fryer', .15, .15, 85, { ...F, c: MINT }]] }], ['plant', .2, 5.9, {}],
    ['dining-6', 3.4, 3.5, {}], ...dine(3.4, 3.5, TEAL), ['lamp-pendant', 4.4, 3.8, { z: 205, c: RED, air: 1 }], ['person', 1.9, 5.6, { p: 0, dir: 'SE' }]] },
  living: { name: 'Living room', w: 8, d: 7, shell: { floor: '#e3bf9c', a: '#a9cbc6', b: '#c4dcd4', wall: '#f3e7da', wallH: 78, windows: [['L', 2.6, 4.6, 120, 250, W]] }, items: [
    ['tv-oled', 2.65, 0, { z: 98, on: 1 }], ['tv-unit', 2.7, .05, { c: DARK, top: [['console', 1.45, .05, 48, { c: WHITE, on: 1 }]] }], ['speaker', 2.2, .12, {}], ['speaker', 5.05, .12, {}], ['plant', 1.2, .2, { c: YEL }], ['bookshelf', 5.8, .03, { c: OAK }], ['ac-split', 5.7, 0, { z: 228, on: 1, c: WHITE }], ['air-purifier', 7.15, .2, {}],
    ['rug-long', 2.4, 2.4, {}], ['sofa-3', .1, 2.2, { ...F, c: TEAL }], ['coffee-table', 2.9, 2.75, {}], ['beanbag', 5.6, 2.3, { c: YEL }], ['armchair', .1, 5.2, { ...F, c: PINK }], ['lamp-floor', .15, 1.45, { on: 1 }], ['robot-vac', 4.7, 5.6, { on: 1 }], ['person', 2.6, 5.3, { p: 1, dir: 'SE' }], ['side-table', 6.5, 4.8, { top: [['laptop', 0, .02, 52, { on: 1 }]] }]] },
  retro: { name: 'Old-time living room', w: 7, d: 6, shell: { floor: '#c99a78', a: '#e0b98f', b: '#eccfa6', stripe: 1, wall: '#b98a6e', wallH: 92, windows: [['R', 3.6, 5, 130, 250, '#d98d94']] }, items: [
    ['tv-bw', 2.05, .1, { on: 1 }], ['side-table', 1.2, .15, { c: DARK, top: [['telephone', .06, .08, 52, {}]] }], ['nightstand', 3.55, .12, { c: DARK, top: [['gramophone', 0, -.05, 50, {}]] }], ['clock', 2.5, 0, { z: 212, c: DARK }], ['fridge-retro', 5.9, .05, { c: MINT }], ['side-table', 4.7, .15, { c: DARK, top: [['radio', -.08, .1, 52, { on: 1, c: '#c98d70' }]] }],
    ['rug-round', 2.5, 2.3, { c: RED }], ['coffee-round', 3, 2.8, { c: DARK }], ['sofa-2', .1, 2.2, { ...F, c: SAGE }], ['chair-rocking', 4.9, 2.3, { c: DARK }], ['plant', .2, 4.9, { c: PINK }], ['lamp-floor', .2, 1.45, { c: PINK, on: 1 }], ['person', 1.8, 4.7, { p: 4, dir: 'SE' }], ['fan-ceiling', 2.9, 2.3, { z: 262, on: 1, air: 1 }]] },
  bedroom: { name: 'Bedroom', w: 7, d: 6.5, shell: { floor: '#ecccaa', a: '#cbbfd8', b: '#e0d5e6', stripe: 1, windows: [['R', 2.75, 4.05, 140, 262, PINK]] }, items: [
    ['nightstand', 1.75, .1, { c: WHITE, top: [['lamp-table', .1, .05, 50, { on: 1 }]] }], ['bed-double', 2.45, .05, { c: '#a48db3' }], ['nightstand', 4.45, .1, { c: WHITE, top: [['radio', -.05, .06, 50, { c: MINT }]] }], ['wardrobe', 5.3, .05, { on: 1, c: OAK }], ['painting', .55, 0, { z: 160, c: WHITE }], ['plant', .8, .3, { c: MINT }],
    ['dresser', .02, 1.3, { ...F, on: 1, c: WHITE }], ['stool', .85, 1.7, { c: PINK }], ['desk', .02, 3, { ...F, c: OAK, top: [['laptop', .12, .45, 73, { ...F, on: 1, c: PINK }]] }], ['chair-office', 1, 3.4, { ...F, back: 1, c: '#d98d94' }], ['bookshelf', 0, 5, { ...F, c: OAK }], ['rug-round', 3, 3.2, { c: PINK }], ['mirror', 5.7, 2.4, { c: WHITE }], ['person', 4.1, 4.3, { p: 2, dir: 'SW' }], ['ac-split', 5.3, 0, { z: 226, on: 1 }]] },
  laundry: { name: 'Laundry room', w: 7, d: 5.5, shell: { floor: '#dfe6e4', tile: '#c9d9d8', a: '#bcd3dc', b: '#d3e3e6', wall: '#f8f3ec', wallH: 150, tiles: 1, windows: [['L', 2.3, 3.7, 170, 262]] }, items: [
    ['washer-stack', .15, .05, { on: 1, c: '#c9d1d6' }], ['washer-front', 1.15, .05, { on: 1, c: WHITE }], ['dryer', 2.05, .05, { c: WHITE }], ['washer-top', 3, .05, { on: 1, c: BLUE }], ['washer-twin', 3.95, .08, { on: 1, c: WHITE }], ['wall-cabinet', 1.15, 0, { z: 190, c: BLUE }], ['wall-cabinet', 2.17, 0, { z: 190, c: BLUE }], ['geyser', 4.3, 0, { z: 195, on: 1 }], ['ac-window', 5.6, 0, { z: 200 }],
    ['air-cooler', 5.6, .2, { on: 0 }], ['ironing', 3.1, 2.9, { c: PINK }], ['vacuum', .5, 3.7, {}], ['shoe-rack', .02, 1.6, { ...F }], ['robot-vac', 5.2, 4.2, { on: 1 }], ['fan-stand', 6.1, 2, { on: 1 }], ['person', 2.1, 4, { p: 5, dir: 'SE' }]] },
  bathroom: { name: 'Bathroom', w: 5.5, d: 5, shell: { floor: '#f3e3dc', tile: '#e8c7c2', a: '#dfe9e4', b: '#edf3ee', wall: '#a7cdc7', wallH: 165, tiles: 1, windows: [['R', 3.35, 4.45, 180, 262]] }, items: [
    ['shower', .05, .05, { c: YEL, on: 1 }], ['basin', 1.55, .02, { on: 1, c: WHITE }], ['toilet', 2.7, .02, { c: WHITE }], ['shoe-rack', 3.9, .02, { c: WHITE }], ['bathtub', .1, 1.9, { ...F, on: 1, c: PINK }], ['rug-round', 2, 1.9, { c: PINK }], ['plant', .3, 4.2, { c: YEL }], ['heater', 4.4, 3.6, { on: 1 }]] }
};
const move = (x, y, z, s) => `<g transform="translate(${Math.round((x - y) * 700) / 10} ${Math.round(((x + y) * 35 - z) * 10) / 10})">${s}</g>`;
const size = i => { const a = Home.A[i[0]], f = i[3].flip; return a ? (f ? [a.d, a.w] : [a.w, a.d]) : [.4, .4]; };
function draw(i, night) {
  const [id, x, y, o] = i; if (id === 'person') return Town.run(() => person({ ...C.PRESETS[o.p], carry: false, bag: 'none', ...o.cfg }, x + .2, y + .2, 0, { dir: o.dir }), night);
  const art = (k, q) => `<g data-item="${k}">${Home.asset(k, { ...q, night, on: q.on && !(Home.A[k].group === 'Lights and decor' && !night) })}</g>`;
  return move(x, y, o.z || 0, art(id, o) + (o.top || []).map(t => move(t[1], t[2], t[3], art(t[0], t[4] || {}))).join(''));
}
function room(id, o = {}) {
  const r = ROOMS[id], n = o.night ? (r.shell.dark ? 1 : r.shell.open ? 3 : 2) : 0, kind = i => { const a = Home.A[i[0]]; return i[3].air ? 3 : a && a.wall ? 0 : a && a.flat ? 1 : 2; };
  let s = Town.run(() => shell(r.w, r.d, r.shell, o.floor), n); for (const k of [0, 1]) s += r.items.filter(i => kind(i) === k).map(i => draw(i, n)).join('');
  const all = r.items.filter(i => kind(i) === 2).map(i => { const [w, d] = size(i); return { x0: i[1], y0: i[2], x1: i[1] + w, y1: i[2] + d, i }; }).sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0);
  while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .1 && q.y0 < p.y1) || (q.y1 <= p.y0 + .1 && q.x0 < p.x1)))); if (k < 0) k = 0; s += draw(all.splice(k, 1)[0].i, n); }
  return s + r.items.filter(i => kind(i) === 3).map(i => draw(i, n)).join('');
}
const bounds = id => { const { w, d } = ROOMS[id]; return [600 - d * 70 - 40, 330 - H - 40, (w + d) * 70 + 80, (w + d) * 35 + H + 110]; };
const svg = (id, o = {}) => { const b = bounds(id); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}"${o.size ? ` width="${o.size[0]}" height="${o.size[1]}"` : ''}>${room(id, o)}</svg>`; };
const api = { ROOMS, room, bounds, svg, parts: { shell, draw, size } };
if (node) module.exports = api; else root.Interiors = api;
})(typeof window !== 'undefined' ? window : globalThis);
