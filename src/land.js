/* BlockZero real estate: plots of land, signs, fences and building-site pieces (added to Town.A), and the rules of buying land.
   The city grows to the right in districts. Each district has the same 12 plots in one of two orders.
   A city is plain data that can be saved as JSON: { v, coins, zones, own: { '<district>-<plot>': <asset id> or '' } } ('' is an empty plot). */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room, Town = node ? require('./town.js') : root.Town, World = node ? require('./world.js') : root.World;
const { form, line, dot, mix, dk, lt, INK } = C.lib, { iso, box, P, L, face } = R, { T, place } = Town, W = World.art;
const { def, keep, FL, FR, FT, flat, shade, g, onL, onR, text, cyl, walls, flatRoof, winL, winR, doorL, awnL, board, tuft, blob, wheel, person, bed, CREAM, WOOD, DARK, STEEL, LEAF, SH } = Town.kit;
const { GRASS, SAND, SEA, SHOAL, EARTH, FOAM } = World.C, RED = '#c26f62', TEAL = '#5f9b98', YEL = '#eec27e', SOIL = '#c9a68a', GRAVEL = '#ddd0c4', FENCE = '#fffaf2', PLANK = '#d9ac86';
const rod = (d, c, w = 4) => line(d, INK, w + 3) + line(d, c, w);

/* ---- fences, ropes and signs ---- */
/* fence along x (facing down-left) or along y (facing down-right); gap leaves an opening for the gate */
const fence = (x1, x2, y, c = FENCE, gap) => W.fence(x1, x2, y, c, gap || []);
function fenceY(y1, y2, x, c = FENCE) { const n = Math.max(1, Math.round((y2 - y1) / .42)); let s = ''; for (const z of [18, 40]) s += face(FR(y1, y2, z, z + 7, x), dk(c, .12), { w: 2 }); for (let i = 0; i <= n; i++) { const y = y1 + (y2 - y1) * i / n - .06; s += face(P([x, y, 0], [x, y + .13, 0], [x, y + .13, 52], [x, y + .065, 60], [x, y, 52]), dk(c, .08), { w: 2 }); } return s; }
const stake = (x, y, h = 46) => box(x - .05, y - .05, 0, .1, .1, h, WOOD) + box(x - .05, y - .05, h - 14, .1, .1, 14, RED);
const rope = (a, b, h = 38) => { const p = iso(...a, h), q = iso(...b, h); return line(`M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 + 12} ${q[0]} ${q[1]}`, '#fffaf2', 4.4) + line(`M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 + 12} ${q[0]} ${q[1]}`, RED, 2.2, ' stroke-dasharray="7 6"'); };
/* stakes and rope round a plot; front: only the two sides nearest to us */
function ropes(w, d, front) {
  const m = .22, a = [m, m], b = [w - m, m], c = [w - m, d - m], e = [m, d - m], run = (p, q) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.4)), at = i => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]; let s = ''; for (let i = 0; i < n; i++) s += rope(at(i), at(i + 1)); for (let i = 0; i <= n; i++) s += stake(...at(i)); return s; };
  return front ? run(b, c) + run(e, c) : run(a, b) + run(a, e);
}
const sign = (x, y, t, c, o = {}) => shade(x - .1, y + .1, 1.9, .4) + box(x + .1, y, 0, .1, .1, 132, DARK) + box(x + 1.5, y, 0, .1, .1, 132, DARK) + `<g>${board(x - .08, y + .04, 66, 1.86, 58, t, c, o.size || 19)}</g>` + (o.tag ? board(x + .3, y + .06, 36, 1.1, 26, o.tag, CREAM, 13, { c: YEL }) : '');
/* k makes a sign bigger, for the larger plots */
const grown = (x, y, k, s) => { if (k === 1) return s; const p = iso(x, y); return `<g transform="translate(${p[0]} ${p[1]}) scale(${k}) translate(${-p[0]} ${-p[1]})">${s}</g>`; };
const saleSign = (x, y, k = 1) => grown(x, y, k, sign(x, y, 'FOR SALE', RED));
const soldSign = (x, y, k = 1) => grown(x, y, k, sign(x, y, 'SOLD', TEAL, { size: 25 }));
const gate = (x, y) => box(x, y - .06, 0, .14, .14, 74, CREAM) + box(x + 1.26, y - .06, 0, .14, .14, 74, CREAM) + [0, 1].map(i => face(FL(x + .16 + i * .55, x + .68 + i * .55, 8, 56 + i * 0, y), YEL, { w: 2.2, in: line(L([x + .16 + i * .55, y, 30], [x + .68 + i * .55, y, 30]), dk(YEL, .3), 3) })).join('') + dot(...iso(x + .07, y + .02, 80), 5, INK) + dot(...iso(x + 1.33, y + .02, 80), 5, INK);
const wallL = (x1, x2, y, c = '#d99c84') => box(x1, y, 0, x2 - x1, .22, 62, c, { li: Array.from({ length: Math.round((x2 - x1) * 2.2) }, (_, i) => line(L([x1 + .1 + i * .45, y + .22, 14 + i % 3 * 17], [x1 + .36 + i * .45, y + .22, 14 + i % 3 * 17]), dk(c, .24), 2)).join('') }) + box(x1 - .04, y - .04, 62, x2 - x1 + .08, .3, 9, CREAM);
const wireL = (x1, x2, y) => { let s = '', n = Math.round((x2 - x1) / .22); for (let i = 0; i < n; i++) { const a = x1 + (x2 - x1) * i / n, b = x1 + (x2 - x1) * (i + 1) / n; s += L([a, y, 8], [b, y, 40], [a, y, 72]) + L([b, y, 8], [a, y, 40], [b, y, 72]); } s = line(s, STEEL, 1.5); for (let i = 0; i <= 2; i++) s += box(x1 + (x2 - x1) * i / 2 - .04, y - .04, 0, .08, .08, 84, STEEL); return s + rod(L([x1, y, 80], [x2, y, 80]), '#c7d3da', 3); };

/* ---- the ground of each kind of land: s(w, d) is flat art, up(w, d) stands on it ---- */
const speck = (w, d, n, f, seed = 0) => Array.from({ length: n }, (_, i) => f(.5 + W.rnd(i * 3 + seed) * (w - 1), .5 + W.rnd(i * 3 + 40 + seed) * (d - 1), i)).sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
const patch = (x, y, rx, ry, c, seed = 0) => `<path d="${W.smooth(W.ring(x, y, rx, ry, 1, seed))}" fill="${c}"/>`;
const weed = (x, y, i) => [x + y, g(x, y, 0, tuft(LEAF[i % 3], 8))], pebble = (x, y, i) => [x + y, W.rock(x, y, .16 + i % 3 * .05)];
const furrows = (w, d) => { let s = ''; for (let y = .5; y < d - .3; y += .7) s += flat(FT(.35, y, w - .35, y + .3), dk(SOIL, .16)) + Array.from({ length: Math.floor((w - 1) / .8) }, (_, i) => g(.7 + i * .8, y + .12, 0, line('M0 0V-9M0 -4Q-7 -6 -8 -13M0 -4Q7 -6 8 -13', '#7f9b7c', 3))).join(''); return s; };
const KIND = {
  home: { name: 'Home plot', w: 7.2, d: 6.1, per: 2, c: GRASS, s: (w, d) => patch(w * .5, d * .5, 2.2, 1.6, '#d8c39c', 2) + W.grassMarks(0, 0, w, d, 14), up: (w, d) => speck(w, d, 5, weed) },
  shop: { name: 'Shop plot', w: 7.2, d: 7.2, per: 3, c: GRAVEL, s: (w, d) => patch(w * .4, d * .55, 2.4, 1.9, '#cfc0b4', 1) + patch(w * .75, d * .3, 1, .8, '#cfc0b4', 4), up: (w, d) => speck(w, d, 7, pebble, 9) + speck(w, d, 3, weed, 4) },
  big: { name: 'Big city plot', w: 11, d: 8.4, per: 2.5, c: '#c4d3a2', s: (w, d) => patch(w * .3, d * .4, 2, 1.4, '#d8c39c', 5) + patch(w * .7, d * .62, 2.3, 1.4, '#d8c39c', 1) + W.grassMarks(0, 0, w, d, 26), up: (w, d) => speck(w, d, 9, weed, 7) + W.rock(w - 1.2, 1, .5) },
  hill: { name: 'Hillside estate', w: 14, d: 12, per: 1.2, c: '#adc48f', s: (w, d) => [[w * .4, d * .42, 4.6, 3.6, '#a2bb84'], [w * .4, d * .42, 3.2, 2.4, '#98b27b'], [w * .4, d * .42, 1.7, 1.2, '#8ea972']].map((q, i) => patch(...q, i)).join('') + W.grassMarks(0, 0, w, d, 40), up: () => W.pine(1.2, 1.6, 1) + W.pine(3, 1.1, .8) + W.rock(5.4, 4.4, 1) + W.pine(11.8, 1.6, .95) + W.rock(10.4, 6, .7) + W.pine(1.3, 7.4, .85) },
  farm: { name: 'Farm land', w: 7.4, d: 11, per: 1, c: SOIL, s: furrows, up: () => '' },
  beach: { name: 'Beach plot', w: 8.4, d: 4.2, per: 5, c: '#f7e9c9', s: (w, d) => patch(w * .6, d * .5, 2, .9, '#efdcb4', 2), up: () => W.starfish(2, 2.6) + W.starfish(6.6, 1.2, '#eec27e') + W.rock(7.5, .9, .4) },
  sea: { name: 'Private island', w: 10.6, d: 10.6, per: 3, c: null, s: (w, d) => `<path d="${W.smooth(W.ring(w / 2, d / 2, 4.2, 3.9, 1, 3))}" fill="${SHOAL}"/>` + patch(w / 2, d / 2, 2.8, 2.5, '#f3e2bd', 3) + patch(w / 2 - .2, d / 2 - .3, 1.5, 1.2, GRASS, 1), up: (w, d) => blob(w / 2 - .5, d / 2 - .6, 36) + g(w / 2 - .5, d / 2 - .6, 0, W.palmArt) + W.rock(w / 2 + 1.7, d / 2 - .8, .5) + [[1, 1], [w - 1, 1], [1, d - 1], [w - 1, d - 1]].map(p => W.buoy(...p)).join('') }
};
const base = (k, w, d) => { const q = KIND[k]; return q.c ? face(FT(0, 0, w, d), q.c, { w: 2.2, in: q.s(w, d) }) : q.s(w, d); };
/* a plot of land. state: '' for sale, 'own' bought and fenced, 'site' being built on, 'built' only the ground */
function plot(k, state, w = KIND[k].w, d = KIND[k].d) {
  const q = KIND[k], m = .18, mid = w / 2;
  if (state === 'built') return k === 'sea' ? '' : face(FT(0, 0, w, d), k === 'shop' ? '#eadccb' : k === 'beach' ? q.c : GRASS, { w: 2.2, in: k === 'shop' ? grid(w, d) : k === 'beach' ? '' : W.grassMarks(0, 0, w, d, Math.round(w * d / 5)) });
  if (k === 'sea') return base(k, w, d) + q.up(w, d) + (state === 'own' ? soldSign(mid - .6, d / 2 + .9, 1.4) : state ? foundation(mid - 1.4, d / 2 - .8, 2.8, 2.2) : saleSign(mid - .6, d / 2 + .9, 1.4));
  if (state === 'site') return face(FT(0, 0, w, d), SOIL, { w: 2.2, in: patch(mid, d / 2, w * .36, d * .34, dk(SOIL, .1), 2) }) + wood(w, d);
  if (state === 'own') return base(k, w, d) + fence(m, w - m, m) + fenceY(m, d - m, m) + q.up(w, d) + soldSign(mid + (w > 8 ? 1.2 : .7), d - 1.3, w > 9 ? 1.6 : 1.2) + fenceY(m, d - m, w - m) + fence(m, w - m, d - m, FENCE, [mid - .75, mid + .75]) + gate(mid - .7, d - m);
  return base(k, w, d) + ropes(w, d) + q.up(w, d) + saleSign(mid - 1.1, d - 1.4, w > 9 ? 1.8 : 1.35) + ropes(w, d, true);
}
const grid = (w, d) => { let t = ''; for (let i = 1; i < w; i++) t += L([i, 0, 0], [i, d, 0]); for (let i = 1; i < d; i++) t += L([0, i, 0], [w, i, 0]); return line(t, '#cfc4be', 1.8); };

/* ---- building-site pieces ---- */
const bricks = (x, y, n = 3) => { let s = shade(x, y + .1, 1.7, 1); for (let j = 0; j < n; j++) for (let k = 0; k < 2; k++) for (let i = 0; i < 3 - (j === n - 1 ? 1 : 0); i++) s += box(x + i * .5 + (j === n - 1 ? .25 : 0), y + k * .42, j * 17, .48, .4, 17, i % 2 ? '#d99c84' : '#cf8c74'); return s; };
const heap = (x, y, c = '#e8cf9f') => { const p = iso(x + .9, y + .9); return `<ellipse cx="${p[0] + 6}" cy="${p[1] + 6}" rx="86" ry="38" fill="${SH}" opacity=".2"/>` + form(`M${p[0] - 80} ${p[1]}C${p[0] - 50} ${p[1] - 40} ${p[0] - 24} ${p[1] - 74} ${p[0]} ${p[1] - 76}C${p[0] + 26} ${p[1] - 72} ${p[0] + 54} ${p[1] - 36} ${p[0] + 82} ${p[1]}C${p[0] + 50} ${p[1] + 42} ${p[0] - 50} ${p[1] + 42} ${p[0] - 80} ${p[1]}Z`, c, { w: 2.6, shade: `M${p[0] + 14} ${p[1] - 90}H${p[0] + 120}V${p[1] + 60}H${p[0] + 30}Z`, in: line(`M${p[0] - 40} ${p[1] - 6}q14 -8 26 0M${p[0] - 10} ${p[1] - 36}q10 -7 20 0M${p[0] - 6} ${p[1] + 14}q12 -7 24 0`, dk(c, .2), 2.2) }) + rod(`M${p[0] + 34} ${p[1] - 8}L${p[0] + 12} ${p[1] - 92}`, WOOD, 4) + form(`M${p[0] + 26} ${p[1] - 14}l16 -5l8 24q-10 8 -18 3Z`, STEEL, { w: 2.2 }); };
const mixer = (x, y) => shade(x, y + .2, 1.5, .9) + wheel(x + .3, y + .8, 15) + wheel(x + 1.15, y + .8, 15) + box(x + .1, y + .1, 26, 1.25, .6, 9, YEL) + g(x + .75, y + .4, 40, `<g transform="rotate(-24)">${form('M-34 -8C-38 -50 -22 -66 -16 -80H16C22 -66 38 -50 34 -8Q0 8 -34 -8Z', '#e59a5c', { w: 2.6, shade: 'M8 -90H50V10H8Z', in: line('M-36 -34Q0 -20 36 -34', dk('#e59a5c', .3), 3) })}<ellipse cx="0" cy="-80" rx="16" ry="6" fill="#7a6270" stroke="${INK}" stroke-width="2.500"/></g>`);
const foundation = (x, y, w, d) => box(x, y, 0, w, d, 16, '#cfc6c6') + face(FT(x + .25, y + .25, x + w - .25, y + d - .25, 16), '#e4dcda', { w: 2, in: line(L([x + w / 2, y, 16], [x + w / 2, y + d, 16]) + L([x, y + d / 2, 16], [x + w, y + d / 2, 16]), '#bdb2b4', 5) });
/* timber frame of a house going up */
function frame(x, y, w, d, h = 190) {
  const post = (a, b) => box(x + a - .06, y + b - .06, 16, .12, .12, h, PLANK), nx = Math.max(2, Math.round(w / 1.1)), ny = Math.max(2, Math.round(d / 1.1)); let s = foundation(x - .15, y - .15, w + .3, d + .3);
  for (let i = 0; i <= nx; i++) s += post(w * i / nx, 0); for (let i = 1; i <= ny; i++) s += post(0, d * i / ny);
  s += box(x - .06, y - .06, 16 + h, w + .12, .12, 12, PLANK) + box(x - .06, y - .06, 16 + h, .12, d + .12, 12, PLANK);
  for (let i = 1; i < ny; i++) s += post(w, d * i / ny); for (let i = 1; i <= nx; i++) s += post(w * i / nx, d);
  s += rod(L([x + .1, y + d, 24], [x + w / nx - .1, y + d, h]) + L([x + w, y + d - .1, 24], [x + w, y + d - d / ny + .1, h]), PLANK, 4) + box(x + w - .06, y - .06, 16 + h, .12, d + .12, 12, PLANK) + box(x - .06, y + d - .06, 16 + h, w + .12, .12, 12, PLANK);
  for (let i = 0; i <= nx; i++) { const X = x + w * i / nx; s += rod(L([X, y - .2, h + 26], [X, y + d / 2, h + 26 + d * 26], [X, y + d + .2, h + 26]), PLANK, 5); } return s + rod(L([x - .1, y + d / 2, h + 28 + d * 26], [x + w + .1, y + d / 2, h + 28 + d * 26]), PLANK, 6);
}
function crane() {
  const h = 620, m = 1.05, s0 = .3, top = iso(m + s0 / 2, m + s0 / 2, h), J = [top[0] + 210, top[1] + 105], K = [top[0] - 92, top[1] - 46], lat = (a, b, n, up) => { let s = ''; for (let i = 0; i < n; i++) { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = p(i / n), v = p((i + .5) / n), w = p((i + 1) / n); s += `M${u[0]} ${u[1]}L${v[0]} ${v[1] - up}L${w[0]} ${w[1]}`; } return s; };
  let s = shade(.4, .7, 2, 1.8) + box(.35, .35, 0, 1.7, 1.7, 26, '#cfc6c6'), z = ''; for (let i = 0; i < 12; i++) { const a = 26 + i * (h - 26) / 12, b = 26 + (i + 1) * (h - 26) / 12; z += L([m, m + s0, a], [m + s0, m + s0, b]) + L([m + s0, m + s0, a], [m + s0, m, b]); }
  s += box(m, m, 26, s0, s0, h - 26, YEL, { li: '' }) + line(z, dk(YEL, .35), 3);
  s += rod(lat(K, top, 3, 20), YEL, 3) + rod(`M${K[0]} ${K[1]}L${top[0]} ${top[1]}`, YEL, 6) + form(`M${K[0] - 14} ${K[1] - 6}h30v38h-30Z`, '#b9b0b8', { w: 2.6 });
  s += box(m - .1, m - .1, h - 6, .5, .5, 50, RED, { li: flat(FL(m, m + .3, h + 8, h + 34, m + .4), '#a9d0d8') }) + rod(`M${top[0]} ${top[1] - 40}V${top[1] - 110}`, YEL, 6) + line(`M${top[0]} ${top[1] - 108}L${K[0] + 8} ${K[1] - 4}M${top[0]} ${top[1] - 108}L${top[0] + 140} ${top[1] + 56}`, INK, 2.4);
  s += rod(lat([top[0] + 14, top[1] + 7], J, 7, 24), YEL, 3) + rod(`M${top[0] + 14} ${top[1] + 7}L${J[0]} ${J[1]}`, YEL, 6); const hx = top[0] + 160, hy = top[1] + 80;
  return s + line(`M${hx} ${hy}V${hy + 200}`, INK, 2.6) + form(`M${hx - 7} ${hy + 198}h14v14h-14Z`, RED, { w: 2.2 }) + line(`M${hx} ${hy + 212}l-34 26M${hx} ${hy + 212}l34 26`, INK, 2) + form(`M${hx - 42} ${hy + 238}h84v13h-84Z`, '#c98d70', { w: 2.4 });
}
function digger() {
  const track = y => face(P([.5, y, 0], [2.7, y, 0], [2.95, y, 16], [2.7, y, 32], [.5, y, 32], [.25, y, 16]), '#6e6470', { w: 2.6, in: [.7, 1.15, 1.6, 2.05, 2.5].map(x => onL(x, y, 16, dot(0, 0, 8, '#b9b0b8'))).join('') });
  return shade(.2, .5, 3, 1.4) + track(.5) + box(.3, .75, 6, 2.6, .5, 24, '#5c5358') + track(1.55) + box(.35, .4, 34, 2, 1.2, 38, YEL, { li: flat(FL(.35, 2.35, 34, 44, 1.6), '#6e6470') }) + box(1.15, .55, 72, 1, .9, 66, YEL, { li: flat(FL(1.26, 2.02, 84, 128, 1.45), '#a9d0d8'), ri: flat(FR(.65, 1.35, 84, 128, 2.15), '#93bcc8') }) + box(1.08, .48, 138, 1.14, 1.04, 8, CREAM) + (() => { const a = iso(2.35, 1.1, 60), b = [a[0] + 86, a[1] - 78], c = [a[0] + 142, a[1] + 22]; return line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`, INK, 21) + line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`, YEL, 15.5) + line(`M${a[0] + 34} ${a[1] - 12}L${b[0] - 8} ${b[1] + 16}`, STEEL, 5) + dot(b[0], b[1], 6, INK) + dot(b[0], b[1], 3.4, CREAM) + form(`M${c[0] - 26} ${c[1] - 4}h38l8 26q-4 24 -28 26q-16 -2 -26 -22Z`, STEEL, { w: 2.6, in: line(`M${c[0] - 20} ${c[1] + 12}h34`, dk(STEEL, .25), 3) }) + line(`M${c[0] - 14} ${c[1] + 40}l-5 9M${c[0] - 2} ${c[1] + 46}l-3 9`, INK, 4); })();
}
const pipes = (x, y) => { let s = shade(x, y + .1, 2.4, 1.2); const one = (a, b, z) => { const p = iso(a, b, z), q = iso(a + 2.1, b, z); return line(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, INK, 37) + line(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, '#d8c6ba', 32) + dot(...q, 18, INK) + dot(...q, 15.500, '#e6d8cc') + dot(...q, 9.500, '#7a6270'); }; return s + one(x, y + .25, 18) + one(x, y + .72, 18) + one(x, y + .49, 47); };
/* what stands on a plot while it is being built on */
const wood = (w, d) => { const a = Math.min(w - 2.6, 5.4), b = Math.min(d - 1.6, 4.4); return frame(.6, .6, a, b, 170) + (d > 5 ? bricks(w - 1.9, d - 1.6) + (w > 6.6 ? mixer(.5, d - 1.1) : '') : ''); };
function office() {
  return walls(3.4, 2.8, 172, '#f3e3c4', { plinth: '#cbbdb8' }) + flatRoof(3.4, 2.8, 172, box(.5, .5, 172, .8, .7, 34, '#ece4e0'), TEAL) + doorL(.35, 2.8, TEAL, .95, 128) + winL(1.75, 3, 52, 122, 2.8, { box: 1 }) + winR(.7, 2.1, 52, 122, 3.4) + awnL(1.55, 3.2, 2.8, 146, RED, { d: .6, dr: 30 }) + board(.35, 2.84, 176, 2.7, 46, 'LAND OFFICE', TEAL, 20);
}
const billboard = () => shade(.1, .7, 4, .5) + [.4, 3.3].map(x => box(x, .4, 0, .16, .16, 130, STEEL)).join('') + box(.05, .4, 120, 3.8, .2, 170, CREAM, { li: flat(FL(.18, 3.72, 130, 280, .6), '#a9d0d8') + flat(FL(.18, 3.72, 130, 172, .6), GRASS) }) + keep(onL(.95, .6, 160, form('M-34 0V-34L0 -62L34 -34V0Z', '#f1d5cb', { w: 2.6 }) + form('M-42 -30L0 -66L42 -30L34 -26L0 -54L-34 -26Z', RED, { w: 2.6 }) + form('M-8 0V-24H8V0Z', TEAL, { w: 2.2 }))) + keep(onL(2.55, .6, 232, text('NEW HOMES', 23, RED, { w: 0, plain: 1 }) + text('COMING SOON', 17, '#4b3832', { y: 30, plain: 1 })));

/* ---- things that can fill a plot ---- */
const court = () => { const c = '#d99c84', wl = (d, w = 3) => line(d, '#fffaf2', w), p = iso(3.4, 2.5), hoop = (x, y, f) => box(x, y - .06, 0, .12, .12, 150, STEEL) + (f ? face(FR(y - .45, y + .45, 130, 188, x + .14), CREAM, { in: line(FR(y - .18, y + .18, 142, 164, x + .14), RED, 3) }) : face(FR(y - .45, y + .45, 130, 188, x), CREAM)) + (f ? g(x + .4, y, 138, `<ellipse rx="17" ry="8" fill="none" stroke="${INK}" stroke-width="6"/><ellipse rx="17" ry="8" fill="none" stroke="${RED}" stroke-width="3"/>` + line('M-14 4L-8 26M0 8V28M14 4L8 26M-8 26H8', '#fffaf2', 1.8)) : ''); return face(FT(0, 0, 6.8, 5), '#8fae9b') + face(FT(.4, .4, 6.4, 4.6), c, { in: wl(L([3.4, .4, 0], [3.4, 4.6, 0])) + `<ellipse cx="${p[0]}" cy="${p[1]}" rx="70" ry="35" fill="none" stroke="#fffaf2" stroke-width="3"/>` + flat(FT(.4, 1.7, 1.8, 3.3), TEAL) + flat(FT(5, 1.7, 6.4, 3.3), TEAL) + wl(FT(.4, 1.7, 1.8, 3.3) + FT(5, 1.7, 6.4, 3.3) + FT(.5, .5, 6.3, 4.5)) }) + hoop(.35, 2.5, 1) + person({ ...C.PRESETS[2], carry: false }, 2.2, 1.5, 0, { dir: 'SE' }) + g(3, 3, 0, dot(0, -12, 12, INK) + dot(0, -12, 9.6, '#e59a5c') + line('M-9 -12H9M0 -21V-3', INK, 1.6)) + person({ ...C.PRESETS[5], carry: false }, 4.6, 3.6, 0, { dir: 'NW' }) + hoop(6.3, 2.5, 0); };
const parking = () => { let s = face(FT(0, 0, 7, 6), '#b9b0b8', { in: [0, 1, 2, 3, 4].map(i => flat(FT(.35, .55 + i * 1.12, 3.5, .62 + i * 1.12), '#fffaf2')).join('') + flat(FT(.35, .55, .42, 5.1), '#fffaf2') + line(L([5.2, .8, 0], [5.2, 5, 0]) + L([5, 4.7, 0], [5.2, 5.1, 0], [5.4, 4.7, 0]), '#fffaf2', 5) }); [['#e0a3a8', 0], ['#7fa3bf', 1], ['#eec27e', 3]].forEach(([c, i]) => { s += place(.45, .5 + i * 1.12, `<g transform="translate(600 330) scale(.86) translate(-600 -330)">${Town.art.car(c, 0)}</g>`); }); return s + box(6.3, .5, 0, .1, .1, 130, STEEL) + box(6, .52, 92, .7, .1, 52, '#6d86ab') + keep(onL(6.35, .63, 104, text('P', 34, CREAM, { plain: 1 }))) + g(6.4, 4.9, 0, T.bush, .8); };
const orchard = () => { let s = face(FT(0, 0, 7, 6), GRASS, { in: [0, 1, 2].map(i => flat(FT(.2, .5 + i * 2, 6.8, 1.5 + i * 2), '#d8c39c')).join('') + W.grassMarks(0, 0, 7, 6, 16) }); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = .9 + i * 1.7, y = 1 + j * 2; s += blob(x, y, 32) + g(x, y, 0, T.oak + [[-24, -150], [14, -172], [30, -128], [-6, -120]].map(p => dot(p[0], p[1], 7.5, INK) + dot(p[0], p[1], 5.4, (i + j) % 2 ? '#d9705f' : '#f0a35c')).join(''), .72); } return s + place(5.2, 4.6, Town.kit.crate(0, 0, 0, WOOD, '#d9705f')); };

/* ---- the assets ---- */
const slab = (w, d, c) => box(0, 0, -30, w, d, 30, EARTH, { t: c }), SEAT = (w, d) => box(0, 0, -30, w, d, 30, '#5f9fbd', { t: SEA });
for (const k in KIND) { const q = KIND[k]; def('land-' + k, q.name, 'Land for sale', q.w, q.d, k === 'hill' ? 260 : k === 'sea' ? 240 : 190, () => (q.c ? slab(q.w, q.d, q.c) : SEAT(q.w, q.d)) + plot(k, '')); }
def('land-owned', 'Fenced plot, sold', 'Land for sale', 7.2, 6.1, 190, () => slab(7.2, 6.1, GRASS) + plot('home', 'own'));
def('land-site', 'House being built', 'Land for sale', 7.2, 6.1, 350, () => slab(7.2, 6.1, SOIL) + plot('home', 'site'));
const S = 'Signs and fences', B = 'Building site', one = (id, name, grp, w, d, h, f) => def(id, name, grp, w, d, h, f, { pad: 1 });
one('sign-sale', 'For Sale sign', S, 2, 1, 150, () => saleSign(.2, .4)); one('sign-sold', 'Sold sign', S, 2, 1, 150, () => soldSign(.2, .4)); one('sign-soon', 'New homes billboard', S, 4, 1, 300, billboard);
one('stakes', 'Survey stakes', S, 3, 3, 60, () => ropes(3, 3) + ropes(3, 3, true)); one('fence-white', 'White fence and gate', S, 4, 1, 80, () => fence(.1, 3.9, .5, FENCE, [1.25, 2.75]) + gate(1.3, .5));
one('fence-wood', 'Wooden fence', S, 3, 1, 70, () => fence(.1, 2.9, .5, PLANK)); one('fence-wire', 'Wire fence', S, 3, 1, 90, () => wireL(.1, 2.9, .5)); one('wall-brick', 'Brick boundary wall', S, 3, 1, 80, () => wallL(.1, 2.9, .4)); one('hedge-row', 'Hedge', S, 3, 1, 60, () => Town.art.hedge(.1, .3, 2.8, .4, 44));
def('land-office', 'Land office', B, 3.4, 2.8, 230, office); one('crane', 'Tower crane', B, 2.4, 2.4, 760, crane); one('digger', 'Digger', B, 4, 2.2, 200, digger); one('mixer', 'Concrete mixer', B, 1.6, 1, 130, () => mixer(.05, .1)); one('foundation', 'Foundation', B, 4, 3, 20, () => foundation(.1, .1, 3.8, 2.8)); one('frame', 'Timber frame', B, 4.4, 3.6, 330, () => frame(.3, .3, 3.8, 3));
one('brick-pile', 'Brick pile', B, 1.8, 1, 60, () => bricks(.1, .1)); one('sand-pile', 'Sand pile', B, 1.8, 1.8, 90, () => heap(0, 0)); one('pipes', 'Pipes', B, 2.6, 1.2, 70, () => pipes(.1, .1));
def('court', 'Basketball court', 'Land uses', 6.8, 5, 200, court); def('parking', 'Car park', 'Land uses', 7, 6, 160, parking); def('orchard', 'Fruit orchard', 'Land uses', 7, 6, 220, orchard);

/* ================= buying land ================= */
const X0 = 120, ZW = 24, MAX = 4, START = 500000, TILE = 10, NAMES = ['Sunrise Fields', 'Maple Meadows', 'Lotus Gardens', 'Palm Bay'], GROW = [0, 40000, 60000, 80000];
/* [kind, x in the district, y, row of the world it belongs to] */
const PLAN = [['shop', .5, .1, 1], ['shop', 8.4, .1, 1], ['shop', 16.3, .1, 1], ['big', .6, 12.9, 2], ['big', 12.4, 12.9, 2], ['home', .5, 27.6, 3], ['home', 8.4, 27.6, 3], ['home', 16.3, 27.6, 3], ['hill', .6, -13.8, 0], ['farm', 16, -12.8, 0], ['beach', 1.2, 35.1, 4], ['sea', 8, 45.4, 4]];
const cityNew = () => ({ v: 1, coins: START, zones: 1, own: {} });
const round = v => Math.round(v / 500) * 500;
/* every plot of the city as it is now */
function plots(city) {
  const out = []; for (let z = 0; z < city.zones; z++) PLAN.forEach(([k, x, y, row], n) => {
    const { w, d, name, per } = KIND[k], id = `${z}-${n}`, X = X0 + z * ZW + (z % 2 ? ZW - x - w : x), sq = Math.round(w * d * TILE * TILE), own = id in city.own, use = own && Town.A[city.own[id]] ? city.own[id] : '';
    out.push({ id, kind: k, zone: z, row, x: X, y, w, d, name, sq, size: `${Math.round(w * TILE)} × ${Math.round(d * TILE)} ft`, price: round(sq * per * (1 + z * .2)), own, use });
  }); return out;
}
const buildCost = id => { const a = Town.A[id]; return Math.max(2000, round(a.w * a.d * a.h * .6)); };
const LAND = ['Homes', 'Buildings', 'Services', 'Land uses', 'Devotional'], WATER = ['island', 'lighthouse', 'houseboat', 'ferry', 'sailboat'], WILD = ['park', 'garden', 'pond', 'lake', 'mountain'];
/* everything that may be built on a plot, by group and then by price */
const rank = a => (LAND.indexOf(a.group) + LAND.length + 1) % (LAND.length + 1);
const choices = p => Object.values(Town.A).filter(a => (p.kind === 'sea' ? WATER.includes(a.id) : a.id !== 'houseboat' && (LAND.includes(a.group) || WILD.includes(a.id))) && a.w <= p.w + .01 && a.d <= p.d + .01).sort((a, b) => rank(a) - rank(b) || buildCost(a.id) - buildCost(b.id));
/* each action returns '' when done, or the reason why not */
const can = (c, n) => c.coins >= n ? '' : 'You need more coins for this';
const buy = (c, p) => p.own ? 'This land is already yours' : can(c, p.price) || (c.coins -= p.price, c.own[p.id] = '', '');
const build = (c, p, id) => !p.own ? 'Buy this land first' : p.use ? 'Clear this land first' : !choices(p).some(a => a.id === id) ? 'This does not fit here' : can(c, buildCost(id)) || (c.coins -= buildCost(id), c.own[p.id] = id, '');
const clear = (c, p) => !p.use ? 'Nothing is built here' : (c.coins += buildCost(p.use), c.own[p.id] = '', '');
const sell = (c, p) => !p.own ? 'This land is not yours' : p.use ? 'Clear this land first' : (c.coins += p.price, delete c.own[p.id], '');
const growCost = c => c.zones < MAX ? GROW[c.zones] : 0;
const grow = c => c.zones >= MAX ? 'The city is as big as it can be' : can(c, growCost(c)) || (c.coins -= growCost(c), c.zones++, '');
/* read a saved city back, dropping anything that does not make sense */
function clean(s) {
  const j = typeof s === 'string' ? JSON.parse(s) : s, c = cityNew(); if (!j || typeof j !== 'object') return c;
  c.zones = Math.max(1, Math.min(MAX, Math.round(+j.zones) || 1)); c.coins = Number.isFinite(+j.coins) && j.coins !== null ? Math.max(0, Math.round(+j.coins)) : START;
  for (const p of plots(c)) if (j.own && Object.hasOwn(j.own, p.id)) { const u = j.own[p.id]; c.own[p.id] = choices(p).some(a => a.id === u) ? u : ''; } return c;
}
/* drawing of a plot on the map, with what stands on it */
function art(p, night, state, top) {
  const st = state || (p.use ? 'built' : p.own ? 'own' : ''), a = p.use && Town.A[p.use];
  return place(p.x, p.y, Town.run(() => plot(p.kind, st), night) + (st === 'built' ? place((p.w - a.w) / 2, (p.d - a.d) / 2, Town.run(top || a.top || a.draw, night)) : ''));
}
const api = { KIND, NAMES, X0, ZW, MAX, plot, plots, art, cityNew, clean, choices, buildCost, buy, build, clear, sell, grow, growCost, office };
if (node) module.exports = api; else root.Land = api;
})(typeof window !== 'undefined' ? window : globalThis);
