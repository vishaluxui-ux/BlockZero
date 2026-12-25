/* BlockZero world kit: more homes, public services and landscapes. Adds to the Town registry (Town.A).
   Landscape pieces also carry `top`: the art without its base slab, for laying on shared ground. */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room, Town = node ? require('./town.js') : root.Town;
const { form, line, dot, cloud, mix, dk, lt, INK } = C.lib, { iso, box, P, L, face } = R, K = Town.kit, { T, place } = Town;
const { def, isNight, glass, keep, FL, FR, FT, flat, shade, g, onL, onR, text, cyl, extrude, wheel, bricks, walls, flatRoof, gable, mull, winL, winR, doorL, doorR, awnL, awnR, board, acUnit, steam, crate, umbrella, bed, fountain, lamp, bin, car, van, stool, pot, tuft, flower, blob, person, GOODS, TOY, CREAM, WOOD, DARK, STEEL, LEAF, SH } = K;
const GRASS = '#b7cb97', SAND = '#f3e2bd', WET = '#e3cda3', SEA = '#8fc9d3', SHOAL = '#b4dfe2', DEEP = '#5f9fbd', FOAM = '#f7fcfb', ROCK = '#b9b0b8';
const pathOf = pts => 'M' + pts.map(p => p.map(v => Math.round(v * 10) / 10).join(' ')).join('L');
const poly = (pts, c, o) => face(pathOf(pts) + 'Z', c, o);
/* smooth closed curve through tile points */
function smooth(pts, z = 0) {
  const q = pts.map(p => iso(p[0], p[1], z)), n = q.length, f = v => Math.round(v * 10) / 10; let s = `M${f(q[0][0])} ${f(q[0][1])}`;
  for (let i = 0; i < n; i++) { const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], d = q[(i + 2) % n]; s += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return s + 'Z';
}
const ring = (cx, cy, rx, ry, k = 1, seed = 0, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + .07 * Math.sin(a * 3 + seed) + .05 * Math.cos(a * 2 + seed * 2); return [cx + Math.cos(a) * rx * k * w, cy + Math.sin(a) * ry * k * w]; });
/* solid with a convex outline given clockwise from above */
function prism(pts, z0, z1, c, top) {
  let s = ''; const e = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]).filter(([a, b]) => (b[1] - a[1]) - (b[0] - a[0]) > .001).sort((p, q) => p[0][0] + p[0][1] + p[1][0] + p[1][1] - q[0][0] - q[0][1] - q[1][0] - q[1][1]);
  for (const [a, b] of e) { const t = Math.max(0, Math.min(1, (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]))); s += face(P([...a, z0], [...b, z0], [...b, z1], [...a, z1]), mix(c, dk(c, .3), t), { w: 2.4 }); }
  return s + face(P(...pts.map(p => [...p, z1])), top || lt(c, .4), { w: 2.4 });
}
/* gable with its front on the down-left side, ridge along y */
function gableF(w, d, z, rh, c, wall, o = {}) {
  const k = o.k ?? .28, m = w / 2, e = z - (o.drop ?? 14), D = d + k; let t = '';
  for (let i = 1; i < 7; i++) { const f = i / 7, x = w + k - (m + k) * f, q = e + (z + rh - e) * f; t += line(L([x, -k, q], [x, D, q]), dk(c, .34), 1.8); }
  for (let i = 0; i < 20; i++) { const f = (i % 6) / 7, y = (i * 1.37) % d, h = z + rh - e; t += line(L([w + k - (m + k) * f, y, e + h * f], [w + k - (m + k) * (f + 1 / 7), y, e + h * (f + 1 / 7)]), dk(c, .34), 1.8); }
  const A = [-k, D, e], B = [m, D, z + rh], E = [w + k, D, e], dn = p => [p[0], p[1], p[2] - 16];
  return face(P([0, d, z], [w, d, z], [m, d, z + rh]), wall, { in: o.in || '' }) + face(P(dn(A), dn(B), [m, d, z + rh - 6], [0, d, z - 6]), dk(c, .45), { w: 1.8 }) + face(P(E, [w + k, -k, e], [m, -k, z + rh], B), dk(c, .14), { in: t }) + face(P(A, B, dn(B), dn(A)), lt(c, .15)) + face(P(B, E, dn(E), dn(B)), lt(c, .15)) + face(P(E, [w + k, -k, e], dn([w + k, -k, e]), dn(E)), dk(c, .34));
}
const lawn = (x, y, w, d, s = '') => face(FT(x, y, x + w, y + d), GRASS, { w: 2.2, in: s });
const pathL = (x, y, w, d) => flat(FT(x, y, x + w, y + d), '#f0dfc4');
function fence(x1, x2, y, c = '#fffaf2', gap = []) { let s = ''; const n = Math.round((x2 - x1) / .42), ok = x => !gap.length || x < gap[0] || x > gap[1]; for (const z of [16, 34]) for (const [a, b] of gap.length ? [[x1, gap[0]], [gap[1], x2]] : [[x1, x2]]) s += line(L([a, y, z], [b, y, z]), INK, 6) + line(L([a, y, z], [b, y, z]), c, 2.6); for (let i = 0; i <= n; i++) { const x = x1 + i * (x2 - x1) / n; if (!ok(x)) continue; const p = iso(x, y); s += form(`M${p[0] - 5} ${p[1] - 3}V${p[1] - 42}L${p[0]} ${p[1] - 50}L${p[0] + 5} ${p[1] - 40}V${p[1] + 3}Z`, c, { w: 2.2 }); } return s; }
const railL = (x1, x2, y, z, h = 46, c = '#6d86ab') => { let q = ''; const n = Math.round((x2 - x1) / .26); for (let i = 0; i <= n; i++) q += L([x1 + i * (x2 - x1) / n, y, z], [x1 + i * (x2 - x1) / n, y, z + h]); return line(q, INK, 2.2) + line(L([x1, y, z + h], [x2, y, z + h]), INK, 6.5) + line(L([x1, y, z + h], [x2, y, z + h]), c, 2.8); };
const railR = (y1, y2, x, z, h = 46, c = '#6d86ab') => { let q = ''; const n = Math.round((y2 - y1) / .26); for (let i = 0; i <= n; i++) q += L([x, y1 + i * (y2 - y1) / n, z], [x, y1 + i * (y2 - y1) / n, z + h]); return line(q, INK, 2.2) + line(L([x, y1, z + h], [x, y2, z + h]), INK, 6.5) + line(L([x, y1, z + h], [x, y2, z + h]), c, 2.8); };
const mailbox = (x, y, c = '#c26f62') => g(x, y, 0, line('M0 0V-52', INK, 7) + line('M0 0V-52', DARK, 3) + form('M-16 -52V-70Q-14 -82 2 -80Q18 -76 18 -62V-46Z', c, { w: 2.4 }) + line('M18 -66v-14', '#eec27e', 4));
const tank = (x, y, z, c = '#5f6b78') => cyl(x, y, z, .5, 66, c) + cyl(x, y, z + 66, .22, 12, c);
const plants = (x, y, n = 3, step = .42) => Array.from({ length: n }, (_, i) => g(x + i * step, y, 0, i % 2 ? flower(['#e5a08a', '#eec27e', '#d98d94'][i % 3], 32) : tuft(LEAF[i % 3], 15))).join('');

/* ================= homes ================= */
def('bungalow', 'Bungalow', 'Homes', 6, 5.6, 420, () => {
  const c = '#cfe0d2', t = '#7f9b7c'; let s = lawn(-.4, -.4, 6.9, 6.4, pathL(3.35, 4, .9, 2.1)) + shade(6, .4, .5, 3.8) + walls(6, 4, 230, c, { plinth: '#a29cb0' });
  s += winL(.4, 1.6, 78, 172, 4, { box: 1, curtain: CREAM }) + doorL(3.25, 4, '#c26f62', 1.05, 180) + winL(4.75, 5.65, 78, 172, 4, { curtain: CREAM }) + winR(.6, 1.6, 78, 172, 6, { box: 1, curtain: CREAM }) + winR(2.4, 3.4, 78, 172, 6, { box: 1, curtain: CREAM });
  s += gable(6, 4, 230, 118, '#a7795f', c) + box(4.3, 2.5, 292, .6, .5, 92, '#c98a72') + box(4.22, 2.42, 384, .76, .66, 12, CREAM);
  s += [2.5, 5.05].map(x => box(x, 5, 0, .14, .14, 176, CREAM)).join('') + face(P([2.3, 4, 224], [5.4, 4, 224], [5.4, 5.3, 180], [2.3, 5.3, 180]), '#b98a6e') + face(P([5.4, 4, 224], [5.4, 5.3, 180], [5.4, 4, 180]), dk('#b98a6e', .3)) + face(FL(2.3, 5.4, 170, 180, 5.3), dk('#b98a6e', .2));
  return s + plants(.3, 4.55, 5) + fence(-.3, 6.3, 5.85, '#fffaf2', [3.2, 4.4]) + g(6.05, 5.1, 0, T.bush, .8);
});
def('rowhouses', 'Row houses', 'Homes', 6.3, 5, 620, () => {
  let s = shade(6.3, .4, .7, 3.8) + flat(FT(0, 4, 6.3, 4.9), '#d8ccc6');
  [['#e6a79c', '#7a5a68', 390, '#5f9b98'], ['#f3dcae', '#6d7796', 430, '#c26f62'], ['#abcfcb', '#8a5f55', 400, '#6d86ab']].forEach(([c, rf, h, dr], i) => {
    s += place(i * 2.1, 0, walls(2.1, 4, h, c, { plinth: '#9b8f9c' }) + doorL(.25, 4, dr, .8, 172) + winL(1.25, 1.88, 80, 172, 4, { box: i + 1, curtain: CREAM }) + winL(.28, .88, 262, 352, 4, { curtain: CREAM, on: i !== 1 }) + winL(1.24, 1.84, 262, 352, 4, { curtain: CREAM }) + line(L([0, 4, 226], [2.1, 4, 226]), INK, 7) + line(L([0, 4, 226], [2.1, 4, 226]), CREAM, 3.4) + (i === 2 ? winR(.7, 1.7, 90, 184, 2.1, { box: 1 }) + winR(2.3, 3.3, 90, 184, 2.1, { box: 1 }) + winR(1.5, 2.5, 260, 350, 2.1, { on: false }) : '') + gableF(2.1, 4, h, 128, rf, c, { k: .1, in: '' }) + onL(1.05, 4, h + 42, form('M-15 0a15 15 0 1 1 30 0a15 15 0 1 1-30 0Z', glass(i !== 0), { w: 2.4 }) + line('M-15 0H15M0 -15V15', INK, 2)) + box(1.2, 1, h + 60, .4, .5, 96, '#c98a72') + box(1.14, .94, h + 156, .52, .62, 9, CREAM));
  });
  return s + [1.62, 3.72, 5.82].map((x, i) => g(x, 4.55, 0, pot(['#d98d94', '#eec27e', '#8dbdb8'][i], LEAF[i]), 1.4)).join('');
});
def('villa', 'Garden villa', 'Homes', 7, 7.2, 500, () => {
  const c = '#f6efe6', w = '#c98d70'; let s = lawn(-.4, -.4, 7.9, 7.9, pathL(.5, 5, 1, 2.6)) + shade(7, .4, .5, 4.8) + walls(7, 5, 210, c, { bare: 1, plinth: '#a29cb0' });
  s += doorL(.45, 5, '#5f9b98', 1.05, 176) + face(FL(2, 6.7, 24, 186, 5), glass(), { in: keep(flat(FL(2, 6.7, 24, 34, 5), '#e0b48f') + g(2.7, 5, 30, pot('#d98d94', LEAF[0]), 2) + g(6, 5, 30, pot('#eec27e', LEAF[1]), 2.2)) + (isNight() ? '' : flat(P([2.6, 5, 0], [3, 5, 0], [4.2, 5, 200], [3.8, 5, 200]), '#ffffff', .4)) }) + mull([3.2, 4.35, 5.5].map(x => L([x, 5, 24], [x, 5, 186])).join(''));
  s += winR(.6, 2, 80, 180, 7, {}) + winR(2.8, 4.2, 80, 180, 7, { on: false }) + flatRoof(7, 5, 210, g(6, 1, 210, pot('#d98d94', LEAF[0]), 1.8));
  /* upper timber box, pushed forward */
  let sl = '', sr = ''; for (let z = 250; z < 420; z += 17) { sl += line(L([.2, 5.4, z], [4.4, 5.4, z]), dk(w, .22), 1.6); sr += line(L([4.4, .4, z], [4.4, 5.4, z]), dk(w, .34), 1.6); }
  s += flat(FL(.2, 4.4, 170, 236, 5), SH, .2) + face(FL(.2, 4.4, 236, 424, 5.4), w, { in: sl }) + face(FR(.4, 5.4, 236, 424, 4.4), dk(w, .14), { in: sr }) + winL(.6, 2.9, 272, 388, 5.4, { curtain: CREAM }) + winL(3.3, 4.05, 272, 388, 5.4, {}) + winR(1, 2.2, 280, 384, 4.4, {}) + winR(3, 4.4, 280, 384, 4.4, { on: false }) + place(.2, .4, flatRoof(4.2, 5, 424, acUnit(.5, .5, 424) + face(P([1.7, 1, 430], [3.6, 1, 470], [3.6, 2.4, 470], [1.7, 2.4, 430]), '#6d86ab', { in: line(L([2.33, 1, 443], [2.33, 2.4, 443]) + L([2.96, 1, 456], [2.96, 2.4, 456]) + L([1.7, 1.7, 430], [3.6, 1.7, 470]), CREAM, 1.8) })));
  /* pool */
  s += box(3, 5.7, 0, 3.9, 1.5, 7, CREAM) + face(FT(3.2, 5.88, 6.7, 7.02, 7), '#a5d3da', { in: flat(FT(3.2, 5.88, 6.7, 6.1, 7), '#7fb9c6') + line(L([3.8, 6.5, 7], [4.4, 6.5, 7]) + L([5.4, 6.75, 7], [6, 6.75, 7]), '#ffffff', 3.4) }) + g(5.6, 6.3, 7, form('M-22 0a22 11 0 1 1 44 0a22 11 0 1 1-44 0Z', '#d98d94', { w: 2.4 }) + form('M-10 0a10 5 0 1 1 20 0a10 5 0 1 1-20 0Z', '#a5d3da', { w: 2 }));
  return s + g(.1, 6.6, 0, T.bush, .9) + g(2.2, 6.9, 0, T.bush, .8);
});
def('farmhouse', 'Farmhouse', 'Homes', 9, 6, 560, () => {
  const c = '#f8f0e2'; let s = lawn(-.4, -.4, 9.9, 6.9, pathL(2.1, 4, .9, 2.6)) + shade(5, .4, .5, 3.8) + walls(5, 4, 320, c, { plinth: '#a29cb0' });
  s += winL(.4, 1.4, 90, 180, 4, { curtain: '#d98d94' }) + doorL(2, 4, '#7f9b7c', 1.05, 176) + winL(3.6, 4.6, 90, 180, 4, { curtain: '#d98d94' }) + winL(.5, 1.4, 252, 306, 4, { open: 1 }) + winL(2.1, 3, 252, 306, 4, { open: 1 }) + winL(3.7, 4.6, 252, 306, 4, { open: 1, on: false }) + gable(5, 4, 320, 140, '#7f8f86', c) + box(.8, 2.5, 390, .6, .5, 118, '#c98a72') + box(.72, 2.42, 508, .76, .66, 12, CREAM) + steam(1.1, 2.8, 520, .7);
  s += box(-.05, 4, 0, 5.1, 1.05, 10, WOOD) + [0, 1.75, 3.25, 4.88].map(x => box(x, 4.88, 10, .12, .12, 180, CREAM)).join('') + railL(0, 1.75, 4.95, 10, 40, CREAM) + railL(3.25, 5, 4.95, 10, 40, CREAM) + face(P([-.2, 4, 240], [5.2, 4, 240], [5.2, 5.2, 192], [-.2, 5.2, 192]), '#8f9f96') + face(P([5.2, 4, 240], [5.2, 5.2, 192], [5.2, 4, 192]), dk('#8f9f96', .3)) + face(FL(-.2, 5.2, 182, 192, 5.2), dk('#8f9f96', .2));
  /* barn */
  const b = '#c26f62', x2 = (x, y1, y2) => line(L([x, 4, y1], [x + .75, 4, y2]) + L([x, 4, y2], [x + .75, 4, y1]), CREAM, 5);
  let pl = ''; for (let i = 1; i < 9; i++) pl += line(L([i / 3, 4, 0], [i / 3, 4, 230]), dk(b, .25), 1.6);
  s += place(5.9, 0, shade(3, .4, .5, 3.8) + walls(3, 4, 230, b, { bare: 1, li: pl }) + face(FL(.7, 2.3, 0, 160, 4), CREAM) + face(FL(.76, 1.48, 6, 154, 4), dk(b, .12), { in: x2(.74, 6, 154) }) + face(FL(1.52, 2.24, 6, 154, 4), dk(b, .12), { in: x2(1.5, 6, 154) }) + gableF(3, 4, 230, 150, '#8a5f55', b, { in: face(FL(1.15, 1.85, 262, 316, 4), CREAM) + face(FL(1.2, 1.8, 267, 311, 4), '#5c4a44') }));
  const hay = (x, y, z = 0) => box(x, y, z, .75, .5, 32, '#eccb7c', { li: line(L([x + .22, y + .5, z], [x + .22, y + .5, z + 32]) + L([x + .52, y + .5, z], [x + .52, y + .5, z + 32]), '#b98a4e', 2) });
  return s + hay(6.1, 4.5) + hay(6.95, 4.5) + hay(6.5, 4.55, 32) + bed(5.4, 5.3, 2.8, .7) + g(.4, 5.7, 0, T.bush, .8) + fence(-.3, 4.8, 6.3, '#fffaf2', [1.9, 3.2]);
});
def('aframe', 'A-frame cabin', 'Homes', 4, 5.4, 470, () => {
  const w = '#d2a679'; let pl = ''; for (let i = 1; i < 12; i++) pl += line(L([i / 3, 4, 0], [i / 3, 4, 420]), dk(w, .2), 1.6);
  let s = lawn(-.6, -.4, 5.3, 6.3) + shade(4, .4, .6, 3.8) + box(.2, 4, 0, 3.6, 1.1, 14, WOOD);
  s += gableF(4, 4, 14, 400, '#6f8f86', w, { k: .22, drop: 8, in: pl });
  const A = [2, 4, 372], G = (...q) => face(P(...q.map(p => [p[0], 4, p[1]])), glass()); s += G([1.12, 208], [1.95, 208], [1.95, 344]) + G([2.05, 208], [2.88, 208], [2.05, 344]) + face(FL(1.5, 2.5, 14, 184, 4), CREAM) + face(FL(1.58, 2.42, 14, 176, 4), '#7f9b7c') + face(FL(1.74, 2.26, 84, 160, 4), glass()) + dot(...iso(2.32, 4, 70), 4, '#eec27e') + winL(.72, 1.22, 70, 136, 4, { open: 1 }) + winL(2.8, 3.3, 70, 136, 4, { open: 1 });
  return s + box(.95, 4, 190, 2.1, .16, 9, CREAM) + railL(.2, 1.35, 5.05, 14, 38, CREAM) + railL(2.65, 3.8, 5.05, 14, 38, CREAM) + g(4.4, 4.9, 0, '<ellipse cx="0" cy="2" rx="26" ry="12" fill="#5d4a6b" opacity=".2"/>' + [[-14, 0], [0, 6], [14, 0]].map(p => form(`M${p[0] - 9} ${p[1] - 8}a9 9 0 1 1 18 0a9 9 0 1 1-18 0Z`, '#d2a679', { w: 2.2 })).join('') + form('M-16 -22a9 9 0 1 1 18 0a9 9 0 1 1-18 0Z', '#d2a679', { w: 2.2 }) + form('M-1 -20a9 9 0 1 1 18 0a9 9 0 1 1-18 0Z', '#d2a679', { w: 2.2 }));
});
def('terrace', 'Terrace house', 'Homes', 5, 5.4, 600, () => {
  const c = '#eebf94', t = '#8a5f55'; let s = lawn(-.4, -.4, 6.1, 6.3, flat(FT(-.4, 4, 5.8, 5.9), '#e0d6d0')) + shade(4, .4, 1.4, 3.8) + walls(4, 4, 420, c, { plinth: t });
  s += winL(.35, 1.35, 84, 176, 4, { curtain: CREAM }) + doorL(1.85, 4, '#5f9b98', 1.1, 184) + winL(3.2, 3.8, 84, 176, 4, { curtain: CREAM }) + winR(.5, 1.6, 290, 384, 4, { curtain: CREAM }) + winR(2.4, 3.5, 290, 384, 4, { box: 1, curtain: CREAM, on: false });
  s += face(FL(1.7, 3.1, 224, 396, 4), CREAM) + face(FL(1.78, 3.02, 224, 388, 4), glass()) + mull(L([2.4, 4, 224], [2.4, 4, 388])) + winL(.35, 1.25, 290, 384, 4, { curtain: CREAM });
  s += box(1.3, 4, 208, 2.6, .9, 14, CREAM) + g(1.6, 4.45, 222, pot('#d98d94', LEAF[0]), 1.4) + g(3.55, 4.45, 222, pot('#eec27e', LEAF[1]), 1.4) + railL(1.3, 3.9, 4.9, 222, 48, t) + railR(4.05, 4.9, 3.9, 222, 48, t);
  /* outside stair along the right wall */
  for (let i = 0; i < 9; i++) s += box(4, .3 + i * .38, 0, .8, .38, 208 - i * 23, '#e0d6d0');
  { const q = [[4.8, .3, 256], [4.8, 3.72, 72]]; s += line(L(...q), INK, 7) + line(L(...q), t, 3) + line([.3, 1.16, 2, 2.86, 3.72].map(y => L([4.8, y, 208 - (y - .3) / .38 * 23], [4.8, y, 256 - (y - .3) / 3.42 * 184])).join(''), INK, 2.4); }
  s += flatRoof(4, 4, 420, tank(.8, 2.2, 420) + line(L([1.5, .6, 420], [1.5, .6, 520]) + L([3.5, .6, 420], [3.5, .6, 520]), INK, 6) + line(L([1.5, .6, 518], [3.5, .6, 518]), INK, 2) + ['#d98d94', '#fbf0df', '#8dbdb8'].map((k, i) => { const p = iso(1.8 + i * .55, .6, 517); return form(`M${p[0]} ${p[1]}l30 15v44l-30 -15Z`, k, { w: 2.2 }); }).join('') + `<g transform="translate(0 -420)">${bed(1.8, 2.7, 1.8, .6)}</g>` + g(3.3, 1.6, 420, pot('#c26f62', LEAF[2]), 1.5), '#d98f6f');
  /* a floor pattern by the door */
  { const p = iso(2.4, 5.2); s += `<g transform="translate(${p[0]} ${p[1]}) scale(1 .5)">${form(cloud(0, 0, 40, 40, 8, 16), '#d98d94', { w: 3 })}${form(cloud(0, 0, 25, 25, 8, 10), '#eec27e', { w: 2.6 })}${dot(0, 0, 11, CREAM)}</g>`; }
  return s + g(.4, 4.8, 0, pot('#c98d70', LEAF[1]), 1.9) + mailbox(5.5, 4.9);
});
def('brick', 'Brick walk-up', 'Homes', 4, 5, 980, () => {
  const c = '#c98672', r = dk(c, .12), H = 190, h = H * 4 + 30; let s = shade(4, .4, .7, 3.8) + walls(4, 4, h, c, { plinth: '#7d6a74', li: bricks('L', 0, 4, 40, h - 30, 4, c, 26), ri: bricks('R', 0, 4, 40, h - 30, 4, r, 26) });
  for (let k = 0; k < 4; k++) { const z = 30 + k * H; if (k) { s += winL(1.65, 2.45, z + 66, z + 156, 4, { curtain: CREAM, on: k !== 2 }); }
    for (const x of [.35, 2.95]) s += winL(x, x + .75, z + 66, z + 156, 4, { box: k === 1 ? 2 : 0, curtain: '#dfe5cd', on: (k + (x > 1)) % 3 !== 0 }) + box(x - .1, 4, z + 162, .95, .1, 9, CREAM);
    s += winR(.35, 1.15, z + 66, z + 156, 4, { curtain: CREAM, on: k % 2 === 0 }) + winR(2.5, 3.3, z + 66, z + 156, 4, { curtain: CREAM, on: k !== 1 }); }
  /* fire escape */
  for (let k = 1; k < 4; k++) { const z = 30 + k * H + 40; s += box(4, 1.95, z, .62, 1.75, 7, '#5c5f6e') + railR(1.95, 3.7, 4.62, z + 7, 42, '#7d8494') + (k > 1 ? line(L([4.45, 2.15, z], [4.45, 3.35, z - H + 7]) + L([4.62, 2.15, z], [4.62, 3.35, z - H + 7]), INK, 4.4) + line([0, 1, 2, 3, 4, 5, 6].map(i => L([4.45, 2.3 + i * .16, z - 22 - i * 24], [4.62, 2.3 + i * .16, z - 22 - i * 24])).join(''), INK, 2.4) : line(L([4.5, 3.3, z], [4.5, 3.3, z - 120]) + L([4.5, 3.55, z], [4.5, 3.55, z - 120]) + [0, 1, 2, 3, 4].map(i => L([4.5, 3.3, z - 20 - i * 22], [4.5, 3.55, z - 20 - i * 22])).join(''), INK, 3)); }
  s += [0, 1, 2].map(i => box(1.35, 4, 0, 1.4, .95 - i * .3, 14 * (i + 1), '#d8ccc6')).join('') + `<g transform="translate(0 -42)">${face(FL(1.52, 2.58, 0, 196, 4), CREAM) + face(FL(1.6, 2.5, 0, 188, 4), '#6d86ab') + face(FL(1.75, 2.35, 74, 172, 4), glass())}</g>` + box(1.4, 4, 244, 1.3, .32, 12, CREAM);
  s += flatRoof(4, 4, h, [[.7, .7], [1.7, .7], [.7, 1.7], [1.7, 1.7]].map(p => line(L([p[0], p[1], h], [p[0], p[1], h + 46]), INK, 7)).join('') + cyl(1.2, 1.2, h + 46, .62, 76, WOOD) + (() => { const p = iso(1.2, 1.2, h + 122); return form(`M${p[0] - 66} ${p[1]}Q${p[0]} ${p[1] + 36} ${p[0] + 66} ${p[1]}L${p[0]} ${p[1] - 52}Z`, '#8a6a58', { w: 2.6, shade: `M${p[0]} ${p[1] - 70}H${p[0] + 90}V${p[1] + 50}H${p[0] + 14}Z` }); })() + acUnit(2.6, 2.3, h), '#d8b7a4') + box(-.1, 3.98, h - 6, 4.2, .2, 16, CREAM) + box(3.98, -.1, h - 6, .2, 4.2, 16, CREAM);
  return s + g(.7, 4.5, 0, pot('#8dbdb8', LEAF[0]), 1.8) + g(3.4, 4.5, 0, pot('#8dbdb8', LEAF[1]), 1.8);
});
def('tower', 'High-rise flats', 'Homes', 4.6, 5, 1260, () => {
  const c = '#e8e4ea', t = ['#8dbdb8', '#eec27e', '#d98d94'], H = 158, n = 6, z0 = 200, h = z0 + n * H; let s = shade(4.6, .4, .7, 4) + walls(4.6, 4.2, h, c, { plinth: '#6d7796', bare: 1 });
  s += face(FL(.3, 4.3, 24, 176, 4.2), glass()) + mull([1.3, 3.3].map(x => L([x, 4.2, 24], [x, 4.2, 176])).join('')) + doorL(1.75, 4.2, '#6d7796', 1.1, 170) + face(FR(.3, 3.9, 24, 176, 4.6), glass()) + mull([1.5, 2.7].map(y => L([4.6, y, 24], [4.6, y, 176])).join('')) + box(1.4, 4.2, 180, 1.8, .8, 13, '#6d7796');
  for (let k = 0; k < n; k++) { const z = z0 + k * H, q = t[k % 3];
    s += face(FL(.3, 2.2, z + 10, z + 132, 4.2), glass(k % 3 !== 1)) + mull(L([1.25, 4.2, z + 10], [1.25, 4.2, z + 132])) + winL(2.75, 4.25, z + 48, z + 130, 4.2, { on: k % 2 === 0, curtain: CREAM }) + winR(.4, 1.5, z + 48, z + 130, 4.6, { on: k % 3 !== 0, curtain: CREAM });
    s += face(FR(2.1, 3.9, z + 10, z + 132, 4.6), glass(k % 2 === 1)) + mull(L([4.6, 3, z + 10], [4.6, 3, z + 132]));
    s += box(.15, 4.2, z - 4, 2.2, .72, 12, CREAM) + (k % 2 ? g(.6, 4.5, z + 8, pot('#c98d70', LEAF[k % 3]), 1.2) : '') + box(.15, 4.84, z + 8, 2.2, .08, 38, q) + box(4.6, 1.95, z - 4, .72, 2.1, 12, CREAM) + (k % 2 ? '' : g(4.9, 3.6, z + 8, pot('#c98d70', LEAF[k % 3]), 1.2)) + box(5.24, 1.95, z + 8, .08, 2.1, 38, q); }
  s += flatRoof(4.6, 4.2, h, box(.5, .5, h, 1.7, 1.5, 84, '#d6d0dc', { ri: face(FR(.9, 1.6, h, h + 66, 2.2), '#6d7796') }) + acUnit(2.9, .6, h) + acUnit(2.9, 1.6, h) + line(L([1.2, 1.2, h + 84], [1.2, 1.2, h + 190]), INK, 6) + line(L([1.2, 1.2, h + 84], [1.2, 1.2, h + 190]), '#c26f62', 2.6) + g(.8, 3.2, h, pot('#d98d94', LEAF[0]), 1.5));
  return s + g(.6, 4.8, 0, T.bush, .75) + g(3.8, 4.8, 0, T.bush, .75);
});
def('courtyard', 'Courtyard flats', 'Homes', 8, 6.6, 720, () => {
  const c = '#f0d3b4', t = '#b9695a', H = 185, h = 3 * H + 20; let s = lawn(-.4, -.4, 8.9, 7.4, pathL(3, 4.4, 5.5, .8) + pathL(4.6, 3, .9, 2)) + shade(8, .4, .5, 2.8);
  const col = (x, z, i, k) => winL(x, x + .85, z + 66, z + 154, 3, { curtain: CREAM, box: k ? i % 2 : 0, on: (i + k) % 3 !== 0 });
  s += walls(8, 3, h, c, { plinth: t }); for (let k = 0; k < 3; k++) { const z = 20 + k * H; [3.4, 4.65, 5.9, 6.95].forEach((x, i) => { if (k || i !== 1) s += col(x, z, i, k); }); s += winR(.9, 2, z + 66, z + 154, 8, { curtain: CREAM, box: 1, on: k !== 1 }); if (k) s += box(3.05, 3, z - 6, 4.95, .1, 10, CREAM); }
  s += doorL(4.6, 3, '#5f9b98', .95, 178) + awnL(4.45, 5.7, 3, 226, t, { n: 4, d: .6, dr: 34 }) + flatRoof(8, 3, h, acUnit(5.6, .6, h) + acUnit(6.6, .6, h) + tank(4.2, 1.1, h, '#c98d70') + g(7.3, 2.2, h, pot('#d98d94', LEAF[0]), 1.5), t);
  /* front wing */
  s += place(0, 3, walls(3, 3, h, c, { plinth: t })); for (let k = 0; k < 3; k++) { const z = 20 + k * H; for (const x of [.35, 1.75]) s += winL(x, x + .9, z + 66, z + 154, 6, { curtain: '#dfe5cd', box: k === 1 ? 1 : 0, on: (x > 1) === (k !== 2) }); s += winR(3.5, 4.4, z + 66, z + 154, 3, { curtain: CREAM, on: k === 1 }) + winR(4.85, 5.7, z + 66, z + 154, 3, { curtain: CREAM, box: k ? 1 : 0 }); if (k) s += box(0, 6, z - 6, 3, .1, 10, CREAM) + box(3, 3, z - 6, .1, 3, 10, CREAM); }
  s += place(0, 3, flatRoof(3, 3, h, `<g transform="translate(0 ${-h})">${bed(.5, 1.6, 2, .6)}</g>`, t));
  return s + g(7.4, 3.8, 0, T.blossom, .9) + K.slide(5.7, 5.4) + g(3.7, 6, 0, T.bush, .8) + Town.art.benchAt(6.2, 3.65) + g(8, 6.3, 0, T.bush, .8);
});
def('containers', 'Container homes', 'Homes', 5, 5, 560, () => {
  const B = (x, y, z, w, d, c, li = '', ri = '') => { let a = '', b = ''; for (let i = .2; i < w; i += .2) a += line(L([x + i, y + d, z + 8], [x + i, y + d, z + 122]), dk(c, .2), 1.7); for (let i = .2; i < d; i += .2) b += line(L([x + w, y + i, z + 8], [x + w, y + i, z + 122]), dk(c, .36), 1.7); return box(x, y, z, w, d, 130, c, { li: a, ri: b, t: lt(c, .3) }) + li + ri; };
  const dr = (x, y, z, c) => `<g transform="translate(0 ${-z})">${face(FL(x, x + .75, 6, 116, y), CREAM) + face(FL(x + .06, x + .69, 6, 110, y), c) + face(FL(x + .16, x + .59, 50, 98, y), glass())}</g>`;
  let s = shade(5, .3, .6, 4.6) + B(0, 0, 0, 5, 2.1, '#6d9a98', '', winR(.5, 1.6, 40, 104, 5, { open: 1 })) + B(0, 2.5, 0, 5, 2.1, '#d08468', winL(.4, 1.9, 40, 104, 4.6, { curtain: CREAM }) + dr(2.3, 4.6, 0, '#6d86ab') + winL(3.4, 4.6, 40, 104, 4.6, { open: 1 }), winR(3, 4.1, 40, 104, 5, { open: 1, on: false }));
  s += B(.1, 0, 130, 2.1, 4.8, '#eec27e', winL(.4, 1.8, 170, 234, 4.8, { curtain: CREAM }), winR(.6, 1.6, 170, 234, 2.2, { open: 1 }) + `<g transform="translate(0 -130)">${face(FR(2.6, 3.35, 6, 116, 2.2), CREAM) + face(FR(2.66, 3.29, 6, 110, 2.2), '#c26f62')}</g>`);
  s += box(2.2, 2.5, 130, 2.8, 2.1, 5, WOOD) + g(4.4, 3, 135, pot('#8dbdb8', LEAF[0]), 1.4) + `<g transform="translate(0 -135)">${stool(3.2, 3.2, '#d98d94')}</g>` + railL(2.2, 5, 4.58, 135, 42, '#eec27e') + railR(2.5, 4.6, 4.98, 135, 42, '#eec27e');
  s += [2.45, 4.8].map(x => box(x, 1.95, 130, .13, .13, 130, '#5c5f6e')).join('') + B(0, .2, 260, 5, 2.1, '#a48db3', winL(2.6, 3.4, 300, 364, 2.3, {}) + winL(3.8, 4.7, 300, 364, 2.3, { on: false }), winR(.7, 1.8, 300, 364, 5, { open: 1 }));
  s += `<g transform="translate(0 -390)">${bed(.4, .5, 2, .6)}</g>` + g(4.3, 1.2, 390, pot('#d98d94', LEAF[1]), 1.5);
  s += g(.4, 5, 0, pot('#d98d94', LEAF[0]), 1.6);
  return s + g(1.6, 5, 0, pot('#eec27e', LEAF[1]), 1.6);
});

/* ================= services ================= */
const cross = (k, c = '#c26f62') => `<g transform="scale(${k})">${form('M-10 -30H10V-10H30V10H10V30H-10V10H-30V-10H-10Z', c, { w: 3 / k })}</g>`;
function heli(x, y, z) { const p = iso(x, y, z); return `<g transform="translate(${p[0]} ${p[1]})">${line('M-34 8L30 34M-6 -8L54 20', INK, 5) + line('M-14 -26L-92 -62', INK, 13) + line('M-14 -26L-92 -62', CREAM, 7.500) + form('M-104 -82l16 4l4 26l-14 -4Z', '#c26f62', { w: 2.4 })}${form('M-34 -30C-34 -62 4 -70 30 -56C58 -42 66 -14 50 0C30 12 -34 4 -34 -30Z', CREAM, { w: 2.8, shade: 'M-60 -14C-20 14 30 6 70 -20V30H-60Z', in: `<path d="M14 -66C50 -50 66 -24 60 -6C40 -8 22 -20 14 -36Z" fill="${isNight() ? '#7f8fb4' : '#b7dbe0'}"/>` + line('M14 -66C14 -30 34 -8 62 -6', INK, 2.2) })}<g transform="translate(-10 -26) skewY(26)">${cross(.36)}</g>${line('M8 -64V-80', INK, 6) + line('M-78 -122L94 -38M-60 -42L76 -118', INK, 6) + line('M-78 -122L94 -38M-60 -42L76 -118', '#cfc8cc', 2)}${dot(8, -80, 6, INK)}</g>`; }
def('hospital', 'Hospital', 'Services', 8, 6.4, 900, () => {
  const c = '#f8f3ec', t = '#7fb0ad', H = 165, h = 4 * H + 30; let s = shade(8, .4, .7, 4.8) + walls(5.2, 5, h, c, { plinth: t, bare: 1 });
  s += face(FL(.4, 4.8, 24, 170, 5), glass(), { in: keep(flat(FL(.4, 4.8, 24, 40, 5), '#d8e8e6') + g(1, 5, 30, pot('#d98d94', LEAF[0]), 1.6) + g(4.3, 5, 30, pot('#8dbdb8', LEAF[1]), 1.6)) }) + mull([1.6, 3.6].map(x => L([x, 5, 24], [x, 5, 170])).join('')) + doorL(1.75, 5, t, .82, 160) + doorL(2.65, 5, t, .82, 160) + box(1.4, 5, 184, 2.4, 1, 15, t);
  for (let k = 1; k < 4; k++) { const z = 30 + k * H; for (let i = 0; i < 4; i++) s += winL(.35 + i * 1.18, 1.27 + i * 1.18, z + 54, z + 136, 5, { curtain: '#dff0ee', on: (k * 2 + i) % 3 !== 0 }); s += box(-.05, 5, z - 2, 5.3, .1, 12, t) + box(5.2, 0, z - 2, .1, 5.05, 12, t); if (k > 1) for (let i = 0; i < 3; i++) s += winR(.4 + i * 1.55, 1.5 + i * 1.55, z + 54, z + 136, 5.2, { curtain: '#dff0ee', on: (k + i) % 2 === 0 }); }
  const p = iso(2.6, 2.6, h); s += flatRoof(5.2, 5, h, `<ellipse cx="${p[0]}" cy="${p[1]}" rx="170" ry="85" fill="#9aa6b4" stroke="${INK}" stroke-width="2.600"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="146" ry="73" fill="none" stroke="${CREAM}" stroke-width="6"/>` + line(L([2, 1.9, h], [2, 3.4, h]) + L([3.2, 1.9, h], [3.2, 3.4, h]) + L([2, 2.65, h], [3.2, 2.65, h]), CREAM, 11) + heli(2.7, 2.5, h), t);
  s += board(.5, 4.95, h + 22, 4.2, 72, '', '#5f9b98', 40) + keep(onL(2.95, 5.13, h + 43, text('Hospital', 40)) + onL(1.02, 5.13, h + 58, cross(.66)));
  /* emergency wing */
  s += place(5.2, 0, walls(2.8, 5, 250, c, { plinth: '#c26f62', bare: 1 }) + face(FL(.35, 2.45, 0, 176, 5), CREAM) + face(FL(.43, 1.38, 0, 168, 5), glass()) + face(FL(1.42, 2.37, 0, 168, 5), glass()) + winR(.6, 1.8, 90, 180, 2.8, { curtain: '#dff0ee' }) + winR(2.8, 4, 90, 180, 2.8, { curtain: '#dff0ee' }) + flatRoof(2.8, 5, 250, acUnit(.6, .6, 250) + acUnit(.6, 1.7, 250), '#c26f62'));
  s += box(5.3, 5, 188, 2.6, 1.3, 40, '#c26f62') + keep(onL(6.6, 6.3, 199, text('Emergency', 24))) + [5.36, 7.72].map(x => box(x, 6.14, 0, .12, .12, 188, CREAM)).join('');
  return s + g(.6, 5.6, 0, T.bush, .8);
});
const BADGE = form('M0 -46L12 -30L32 -34L30 -14L44 0L30 14L32 34L12 30L0 46L-12 30L-32 34L-30 14L-44 0L-30 -14L-32 -34L-12 -30Z', '#eec27e', { w: 3 }) + form('M-19 0a19 19 0 1 1 38 0a19 19 0 1 1-38 0Z', '#6d86ab', { w: 2.4 }) + form('M0 -12L3.500 -4L12 -3.500L5.500 2.500L8 11L0 6L-8 11L-5.500 2.500L-12 -3.500L-3.500 -4Z', CREAM, { w: 1.6 });
def('police', 'Police station', 'Services', 6, 6, 660, () => {
  const c = '#dfe3ea', t = '#566a94'; let s = shade(6, .4, .7, 4.8) + walls(6, 5, 400, c, { plinth: t, li: flat(FL(0, 6, 206, 232, 5), t) + line(L([0, 5, 206], [6, 5, 206]) + L([0, 5, 232], [6, 5, 232]), INK, 2), ri: flat(FR(0, 5, 206, 232, 6), dk(t, .15)) + line(L([6, 0, 206], [6, 5, 206]) + L([6, 0, 232], [6, 5, 232]), INK, 2) });
  s += winL(.35, 1.45, 80, 176, 5) + winL(4.6, 5.7, 80, 176, 5) + [.35, 1.95, 3.35, 4.7].map((x, i) => winL(x, x + 1, 274, 364, 5, { on: i !== 2 })).join('') + winR(.5, 1.6, 274, 364, 6) + winR(3.2, 4.3, 274, 364, 6, { on: false });
  let sl = ''; for (let z = 18; z < 170; z += 17) sl += line(L([6, .5, z], [6, 2.9, z]), '#8b93a8', 2); s += face(FR(.4, 3, 0, 180, 6), CREAM) + face(FR(.5, 2.9, 0, 172, 6), '#b8bfcd', { in: sl }) + winR(3.6, 4.6, 80, 176, 6);
  /* porch */
  s += [0, 1].map(i => box(1.7, 5, 0, 2.6, 1.05 - i * .35, 14 * (i + 1), '#d8ccc6')).join('') + `<g transform="translate(0 -28)">${doorL(2.05, 5, t, .92, 160) + doorL(3.03, 5, t, .92, 160)}</g>` + [1.75, 4.05].map(x => box(x, 5.45, 28, .2, .2, 170, CREAM)).join('') + box(1.6, 5, 198, 2.8, .8, 46, t) + keep(onL(3, 5.8, 208, text('Police', 30)));
  s += [1.35, 4.65].map(x => g(x, 5.7, 0, line('M0 0V-104', INK, 8) + line('M0 0V-104', '#8b93a8', 3.6) + (isNight() ? keep('<circle cx="0" cy="-118" r="34" fill="#9fc4f0" opacity=".35"/>') : '') + keep(form('M-15 -118a15 15 0 1 1 30 0a15 15 0 1 1-30 0Z', '#8fb8e4', { w: 2.4 })))).join('');
  const m = L([1, 1, 400], [1, 1, 610]); s += flatRoof(6, 5, 400, line(m, INK, 8) + line(m, '#c26f62', 3.6) + line(L([.7, 1.3, 540], [1.3, .7, 540]) + L([.75, 1.25, 575], [1.25, .75, 575]), INK, 4) + keep(dot(...iso(1, 1, 614), 7, '#e06a5c')) + acUnit(2.4, .7, 400) + acUnit(3.7, .7, 400) + g(5.2, 3.6, 400, pot('#d98d94', LEAF[0]), 1.5), t);
  s += box(2, 4.86, 426, 2, .28, 88, c) + box(1.92, 4.84, 514, 2.16, .32, 11, t) + keep(onL(3, 5.14, 470, `<g transform="scale(.86)">${BADGE}</g>`));
  return s + g(.7, 5.6, 0, T.bush, .8) + g(5.4, 5.6, 0, T.bush, .8);
});
const ambulance = back => van('#f8f3ec', back, true) + keep(onL(back ? 2.2 : 1.1, 1.46, 82, cross(.72))) + flat(FL(.03, back ? 3.37 : 2.95, 34, 44, 1.46), '#c26f62') + box(back ? .9 : 1.9, .3, 124, .4, .9, 12, '#7fa3d8');
const policeCar = back => car('#f3efe9', back) + face(FL(.93, 1.99, 24, 58, 1.31), '#566a94', { w: 2 }) + keep(onL(1.46, 1.32, 36, text('POLICE', 13, CREAM, { plain: 1 }))) + box(back ? 1.5 : 1.05, .25, back ? 105 : 105, .28, .4, 13, '#c26f62') + box(back ? 1.5 : 1.05, .65, 105, .28, .4, 13, '#6f9be0');
def('ambulance', 'Ambulance', 'Vehicles', 3.5, 1.5, 150, () => ambulance(false), { pad: 1 });
def('policecar', 'Police car', 'Vehicles', 3, 1.4, 130, () => policeCar(false), { pad: 1 });

/* ================= nature ================= */
const slab = (w, d, c, top, in_ = '') => box(0, 0, -30, w, d, 30, c, { t: top, ti: in_ });
const EARTH = '#b9a58e';
const land = (id, name, w, d, h, base, top) => def(id, name, 'Nature', w, d, h, () => base() + top(), { top });
/* deterministic scatter */
const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const grassMarks = (x, y, w, d, n) => Array.from({ length: n }, (_, i) => g(x + .3 + rnd(i) * (w - .6), y + .3 + rnd(i + 50) * (d - .6), 0, line('M-6 0l-2 -8M0 0v-10M6 0l2 -8', '#8fae7c', 2.4))).join('');
const rim = (w, d) => line(L([0, 0], [w, 0], [w, d], [0, d], [0, 0]), INK, 2.4);
const wavelets = (x, y, w, d, n, c = '#ffffff', k = 1) => Array.from({ length: n }, (_, i) => g(x + .5 + rnd(i + 7) * (w - 1), y + .4 + rnd(i + 90) * (d - .8), 0, line(i % 2 ? 'M-22 0q11 -10 22 0t22 0' : 'M-14 0q14 -11 28 0', c, 3.4), k)).join('');
const rock = (x, y, k = 1, c = ROCK) => blob(x, y, 34 * k) + g(x, y, 0, form('M-34 4C-38 -14 -24 -34 -8 -34C4 -44 24 -34 30 -18C40 -6 34 8 20 10C2 16 -24 14 -34 4Z', c, { w: 2.6, shade: 'M8 -50H60V30H-4C16 10 18 -14 8 -50Z' }) + line('M-14 -22l10 8', dk(c, .35), 2), k);
const reeds = (x, y) => g(x, y, 0, line('M-12 2Q-14 -24 -18 -40M-4 4V-50M4 4Q8 -20 6 -42M12 2Q18 -16 22 -30', INK, 5) + line('M-12 2Q-14 -24 -18 -40M-4 4V-50M4 4Q8 -20 6 -42M12 2Q18 -16 22 -30', '#7f9b7c', 2.4) + [[-18, -44], [-4, -56], [6, -48]].map(p => form(`M${p[0] - 5} ${p[1]}a5 11 0 1 1 10 0a5 11 0 1 1-10 0Z`, '#9b6b4e', { w: 2 })).join(''));
const lily = (x, y, fl) => { const p = iso(x, y); return form(`M${p[0]} ${p[1]}l22 -9a23 12 0 1 1 -7 -6Z`, LEAF[1], { w: 2.2 }) + (fl ? `<g transform="translate(${p[0] - 4} ${p[1] - 4})">${form(cloud(0, -6, 9, 6, 7, 4.5), '#f3c3c2', { w: 2 })}${dot(0, -6, 3, '#eec27e')}</g>` : ''); };
const duck = (x, y, k = 1) => g(x, y, 0, form('M-24 -6C-20 -20 0 -14 6 -12C4 -26 8 -36 18 -34C28 -32 28 -22 22 -16C26 -2 12 6 -6 4C-18 4 -24 0 -24 -6Z', '#fffaf2', { w: 2.4 }) + form('M26 -28l12 4l-12 4Z', '#eeb56e', { w: 1.8 }) + dot(19, -26, 2, INK), k);
const palmArt = (() => { const fr = (a, l, c) => `<g transform="rotate(${a})">${form(`M0 0C${l * .3} -20 ${l * .75} -20 ${l} 12C${l * .82} 6 ${l * .78} 10 ${l * .7} 12C${l * .62} 2 ${l * .52} 4 ${l * .46} 8C${l * .36} -2 ${l * .2} 2 0 0Z`, c, { w: 2.6 })}</g>`; return form('M-10 2C-6 -50 4 -110 24 -160L36 -156C22 -106 12 -50 12 2Q0 8 -10 2Z', '#c49a6c', { w: 2.8, shade: 'M-20 10C-14 -50 0 -120 26 -170H-20Z', in: line('M-12 -20q12 6 26 0M-8 -48q12 6 26 0M-2 -76q12 6 26 2M6 -104q10 6 24 3M14 -130q8 6 20 3', '#8f6a48', 2.2) }) + `<g transform="translate(30 -160)">${fr(-168, 78, LEAF[2]) + fr(-20, 84, LEAF[2]) + `<g transform="scale(-1 1)">${fr(-28, 84, LEAF[1])}</g>` + fr(28, 78, LEAF[1]) + `<g transform="scale(-1 1)">${fr(24, 74, LEAF[0])}</g>` + fr(-62, 72, LEAF[0]) + `<g transform="scale(-1 1)">${fr(-70, 66, LEAF[2])}</g>` + dot(-5, 6, 7, INK) + dot(-5, 6, 4.8, '#9b6b4e') + dot(8, 7, 7, INK) + dot(8, 7, 4.8, '#9b6b4e')}</g>`; })();
def('palm', 'Palm tree', 'Nature', 1, 1, 260, () => blob(.5, .5, 40) + g(.5, .5, 0, palmArt), { pad: 1 });
const parasol = (x, y, c) => blob(x, y, 40) + g(x, y, 0, line('M0 0L-14 -128', INK, 7) + line('M0 0L-14 -128', CREAM, 3) + form('M-92 -100C-84 -150 -48 -172 -16 -172C22 -172 58 -146 64 -98Q46 -108 30 -96Q10 -110 -12 -96Q-34 -110 -54 -98Q-74 -112 -92 -100Z', CREAM, { w: 2.8, shade: 'M-110 -190H-44L-70 -80H-110Z', in: `<path d="M-16 -172Q-54 -150 -56 -90H-12ZM-16 -172Q28 -152 34 -90L74 -88Q60 -160 -16 -172Z" fill="${c}"/>` }) + dot(-16, -174, 5, INK));
const towel = (x, y, c) => face(FT(x, y, x + .7, y + 1.4), c, { w: 2.2, in: flat(FT(x, y + .2, x + .7, y + .36), CREAM) + flat(FT(x, y + 1.04, x + .7, y + 1.2), CREAM) });
const HULL = (l, w) => [[0, 0], [l * .62, -.04], [l * .86, w * .22], [l, w / 2], [l * .86, w * .78], [l * .62, w + .04], [0, w]];
const rowboat = (c = '#c98d70') => { const o = HULL(2.1, .85), i = o.map(p => [p[0] * .86 + .13, p[1] * .74 + .11]); return flat(P(...HULL(2.3, 1).map(p => [p[0], p[1], -2])), '#ffffff', .5) + prism(o, 0, 20, c, lt(c, .4)) + face(P(...i.map(p => [...p, 19])), dk(c, .4), { w: 2 }) + box(.5, .14, 10, .22, .56, 7, WOOD) + box(1.15, .14, 10, .22, .56, 7, WOOD) + line(L([.8, .3, 22], [.6, 1.5, 2]) + L([.95, .5, 22], [1.5, -.5, 14]), INK, 5.5) + line(L([.8, .3, 22], [.6, 1.5, 2]) + L([.95, .5, 22], [1.5, -.5, 14]), '#eccb7c', 2.4); };
const sailboat = (c = '#c26f62', sail = CREAM) => { const m0 = iso(1.35, .5, 24), m1 = iso(1.35, .5, 260), b = iso(.15, .5, 50), f = iso(2.7, .5, 34); return flat(P(...HULL(3.1, 1.2).map(p => [p[0], p[1], -2])), '#ffffff', .5) + prism(HULL(2.8, 1), 0, 30, c, '#e6c7a0') + box(.5, .24, 30, .75, .52, 20, CREAM) + line(`M${m0}L${m1}`, INK, 7) + line(`M${m0}L${m1}`, WOOD, 3) + form(`M${m1[0] - 5} ${m1[1] + 8}C${m1[0] - 40} ${m1[1] + 90} ${b[0] - 6} ${b[1] - 60} ${b[0]} ${b[1]}L${m0[0] - 5} ${m0[1] - 16}Z`, sail, { w: 2.8, in: line(`M${b[0] - 30} ${b[1] - 40}L${m0[0]} ${m0[1] - 58}`, c, 12) }) + form(`M${m1[0] + 5} ${m1[1] + 26}Q${f[0] - 4} ${f[1] - 100} ${f[0]} ${f[1]}L${m0[0] + 6} ${m0[1] - 14}Z`, lt(c, .35), { w: 2.8 }) + form(`M${m1[0]} ${m1[1]}l26 -6l-26 -12Z`, c, { w: 2.2 }); };
const ferry = () => flat(P(...HULL(6.3, 2.1).map(p => [p[0] - .1, p[1] - .1, -2])), '#ffffff', .55) + prism(HULL(6, 1.9), 0, 46, '#6d86ab', '#e6c7a0') + flat(P([0, 1.9, 8], [3.7, 1.94, 8], [3.7, 1.94, 18], [0, 1.9, 18]), '#c26f62') + box(.4, .3, 46, 3.8, 1.3, 58, CREAM, { li: [0, 1, 2, 3, 4].map(i => face(FL(.6 + i * .72, 1.12 + i * .72, 66, 92, 1.6), glass(), { w: 2 })).join(''), ri: face(FR(.5, 1.4, 66, 92, 4.2), glass(), { w: 2 }) }) + box(1.2, .45, 104, 2.4, 1, 44, CREAM, { li: [0, 1, 2].map(i => face(FL(1.4 + i * .72, 1.9 + i * .72, 116, 138, 1.45), glass(), { w: 2 })).join(''), ri: face(FR(.6, 1.3, 116, 138, 3.6), glass(), { w: 2 }) }) + cyl(1.8, .95, 148, .22, 54, '#c26f62') + steam(1.8, .95, 206, .8);
def('sailboat', 'Sailing boat', 'Vehicles', 3, 1.2, 300, () => sailboat(), { pad: 1 });
def('rowboat', 'Rowing boat', 'Vehicles', 2.2, 1, 60, () => rowboat(), { pad: 1 });
def('ferry', 'Ferry', 'Vehicles', 6, 2, 320, () => ferry(), { pad: 1 });
const houseboat = () => flat(P(...[[-.2, -.2], [5, -.2], [5.6, 1.2], [5, 2.6], [-.2, 2.6]].map(p => [...p, -2])), SHOAL) + prism([[0, 0], [4.6, 0], [5.2, 1.2], [4.6, 2.4], [0, 2.4]], 0, 32, '#5f9b98', '#e6c7a0') + place(.4, .25, `<g transform="translate(0 -32)">${walls(3.4, 1.9, 130, '#f0c4bb', { bare: 1 }) + winL(.3, 1.1, 44, 100, 1.9, { curtain: CREAM }) + face(FL(1.4, 2, 0, 108, 1.9), CREAM) + face(FL(1.46, 1.94, 0, 102, 1.9), '#6d86ab') + winL(2.3, 3.1, 44, 100, 1.9, { curtain: CREAM }) + winR(.5, 1.4, 44, 100, 3.4, {}) + gable(3.4, 1.9, 130, 62, '#8a5f55', '#f0c4bb')}</g>`) + g(4.35, 1.7, 32, pot('#eec27e', LEAF[0]), 1.3) + railL(3.95, 4.6, 2.38, 32, 34, CREAM);
def('houseboat', 'Houseboat', 'Homes', 5.4, 2.4, 330, () => houseboat(), { pad: 1 });
function lighthouse(x, y) { let s = rock(x - .7, y + .6, 1.4) + rock(x + .8, y + .3, 1.2) + rock(x + .1, y + 1, 1.5); const seg = ['#c26f62', CREAM, '#c26f62', CREAM, '#c26f62']; s = cyl(x, y, 0, .95, 26, ROCK) + s; seg.forEach((c, i) => { s += cyl(x, y, 20 + i * 78, .56 - i * .045, 78, c, { r2: .56 - (i + 1) * .045 }); }); const z = 410; s += cyl(x, y, z, .5, 12, '#5c5f6e') + (isNight() ? keep(`<circle cx="${iso(x, y, z + 38)[0]}" cy="${iso(x, y, z + 38)[1]}" r="120" fill="#ffe7a0" opacity=".25"/>`) : '') + cyl(x, y, z + 12, .28, 52, isNight() ? '#ffe7a0' : '#fff1c4'); const p = iso(x, y, z + 64); return s + form(`M${p[0] - 40} ${p[1]}Q${p[0]} ${p[1] + 22} ${p[0] + 40} ${p[1]}L${p[0]} ${p[1] - 50}Z`, '#c26f62', { w: 2.8 }) + dot(p[0], p[1] - 52, 6, INK) + (() => { const q = iso(x, y, 20); return form(`M${q[0] - 34} ${q[1] + 22}v-52q14 -14 28 0v62Z`, '#6d86ab', { w: 2.4 }); })(); }
def('lighthouse', 'Lighthouse', 'Nature', 3, 3, 560, () => slab(3, 3, '#7db4c0', SEA, wavelets(0, 0, 3, 3, 4)) + lighthouse(1.4, 1.3));

/* mountains: a lit face and a shaded face meeting on a ridge */
function peak(x0, y0, x1, y1, px, py, h, c, snow, seed) {
  const A = iso(x0, y1), F = iso(x1, y1), Rr = iso(x1, y0), T0 = iso(px, py, h), j = (a, b, n, amp, k) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / (n + 1), w = (rnd(seed + i + k) - .5) * amp; return [a[0] + (b[0] - a[0]) * t + w, a[1] + (b[1] - a[1]) * t + w * .7]; });
  const left = j(A, T0, 4, h * .1, 1), right = j(T0, Rr, 4, h * .1, 20), rid = j(T0, F, 5, h * .16, 40), fl = `Q${(A[0] + F[0]) / 2 - 20} ${(A[1] + F[1]) / 2 + 22} `, fr = `Q${(F[0] + Rr[0]) / 2 + 20} ${(F[1] + Rr[1]) / 2 + 22} `;
  const Ld = pathOf([A, ...left, T0, ...rid, F]) + fl + A.join(' ') + 'Z', Rd = pathOf([T0, ...rid, F]) + fr + Rr.join(' ') + 'L' + pathOf([...right].reverse()).slice(1) + 'Z';
  let zs = '', zr = ''; if (snow) { const y = T0[1] + h * snow, n = 9, Lx = T0[0] - 420, W = 840; let e = ''; for (let i = 0; i <= n; i++) e += `L${Lx + W * i / n} ${y + (i % 2 ? 34 : -22) * (.6 + rnd(seed + i) * .8)}`; zs = `<path d="M${Lx} ${T0[1] - 60}${e}V${T0[1] - 60}Z" fill="#fdfaf6"/>`; zr = `<path d="M${Lx} ${T0[1] - 60}${e}V${T0[1] - 60}Z" fill="#d5d6e6"/>`; }
  const cr = (o, k) => Array.from({ length: 5 }, (_, i) => { const t = .3 + rnd(seed + i * 3 + k) * .55, s = (rnd(seed + i * 5 + k) * .5 + .15) * o, x = T0[0] + (F[0] - T0[0]) * t + s * h * t * .7, y = T0[1] + (F[1] - T0[1]) * t - Math.abs(s) * h * .1; return line(`M${x} ${y}l${14 * o} 24l${-6 * o} 18`, dk(c, .3), 2.6); }).join('');
  return face(Rd, dk(c, .24), { in: cr(1, 3) + zr, w: 3 }) + face(Ld, c, { in: cr(-1, 9) + zs, w: 3 });
}
const pine = (x, y, k = .8) => blob(x, y, 34 * k) + g(x, y, 0, T.pine, k);
function mountainTop() {
  let s = peak(.2, 1.6, 6, 7.4, 2.2, 4.2, 430, '#b7afbd', .3, 5) + peak(5, .2, 11.4, 5.2, 8.4, 2.4, 400, '#beb5bb', .28, 31) + peak(1.8, 1.4, 10, 8, 5.7, 4.2, 590, '#c4bac0', .32, 12);
  s += peak(.5, 5, 4.2, 8.4, 2.2, 6.6, 190, '#a3bb8a', 0, 60) + peak(7.4, 4.8, 11.4, 8.5, 9.6, 6.6, 220, '#97b182', 0, 77);
  return s + [[.5, 8.6], [1.6, 8.9], [3.6, 8.7], [5, 9.1], [6.6, 8.8], [8, 9.2], [9.6, 8.9], [11.2, 8.2], [11.4, 6], [11.5, 3.6], [11, 9.3]].map((p, i) => pine(p[0], p[1], .7 + (i % 3) * .14)).join('') + rock(2.7, 9.3, .8) + rock(7.3, 9.4, .7);
}
land('mountain', 'Mountain', 12, 10, 760, () => slab(12, 10, EARTH, GRASS, grassMarks(0, 0, 12, 10, 14)), mountainTop);
const water = (pts, inn, rim = SAND) => face(smooth(pts(1.1)), rim, { w: 2.6 }) + face(smooth(pts(1)), SEA, { w: 2.4, in: `<path d="${smooth(pts(.93))}" fill="${SHOAL}"/><path d="${smooth(pts(.8))}" fill="${SEA}"/><path d="${smooth(pts(.45))}" fill="#7dbccb"/>` + inn });
const jetty = (x, y, l) => { let s = ''; for (let i = 0; i < l; i += .9) s += box(x + .08, y + i, -6, .1, .1, 20, DARK) + box(x + .72, y + i, -6, .1, .1, 20, DARK); let p = ''; for (let i = .25; i < l; i += .25) p += line(L([x, y + i, 20], [x + .9, y + i, 20]), dk(WOOD, .25), 1.8); return s + box(x, y, 13, .9, l, 7, WOOD, { ti: p }); };
const lakeTop = () => water(k => ring(5, 4.2, 3.9, 3, k, 1), wavelets(2, 2, 6, 4.4, 8)) + [[1.1, .8], [2.6, .5], [8.9, .9], [9.2, 2.4]].map((p, i) => pine(p[0], p[1], .8 + i % 2 * .15)).join('') + g(.8, 3.2, 0, T.oak, .9) + jetty(6, .7, 2.1) + place(3.4, 3.2, rowboat()) + duck(6.6, 4.6) + duck(7.2, 5.2, .7) + lily(2.3, 5.4, 1) + lily(3, 6.1) + lily(7.7, 3.4, 1) + reeds(1.6, 5.9) + reeds(8.2, 5.8) + rock(8.7, 6.7, .8) + g(1, 7.3, 0, T.bush, .9) + g(9.2, 5.3, 0, T.blossom, .9);
land('lake', 'Lake', 10, 8.4, 300, () => slab(10, 8.4, EARTH, GRASS, grassMarks(0, 0, 10, 8.4, 16)), lakeTop);
const pondTop = () => water(k => ring(2.5, 2.3, 1.7, 1.35, k, 3), wavelets(1.6, 1.4, 2, 1.8, 2)) + rock(1, 1.2, .6) + rock(1.5, .8, .5) + duck(2.7, 2.2, .85) + lily(1.9, 2.9, 1) + lily(3.3, 1.8) + reeds(3.9, 3) + reeds(.9, 2.7) + g(4.2, .8, 0, T.bush, .8) + rock(3.2, 3.9, .55) + g(1, 4.1, 0, flower('#e5a08a', 28)) + g(1.4, 4.3, 0, flower('#eec27e', 24));
land('pond', 'Pond', 5, 4.8, 110, () => slab(5, 4.8, EARTH, GRASS, grassMarks(0, 0, 5, 4.8, 8)), pondTop);

/* river pieces join edge to edge: the water always meets a tile edge from 1.4 to 5 */
const RW = [1.4, 5], ZT = 6.4;
function stream(a, b, inn = '') { const f = q => pathOf(q.map(p => iso(p[0], p[1]))), all = [...a, ...[...b].reverse()]; const off = k => pathOf([...a.map(p => [p[0] + k, p[1] + (p[2] || 0) * k]), ...[...b].reverse().map(p => [p[0] - k, p[1] - (p[2] || 0) * k])].map(p => iso(p[0], p[1]))) + 'Z'; return `<path d="${off(-.28)}" fill="${SAND}"/><path d="${off(0)}" fill="${SHOAL}"/><path d="${off(.3)}" fill="${SEA}"/>` + inn + line(f(a) + f(b), INK, 2.4); }
const bank = (x, s, n = 16, len = ZT) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x + Math.sin(t * Math.PI * 2) * s, t * len]; });
const flow = (x, n, len) => Array.from({ length: n }, (_, i) => g(x + (rnd(i + 3) - .5) * 1.7, .5 + (i + .3) * (len - .8) / n, 0, line('M20 -10Q8 -8 0 0T-20 10', '#ffffff', 3.4))).join('');
const riverArt = () => stream(bank(RW[0], .22), bank(RW[1], .22), flow(3.2, 6, ZT));
const bridge = (x0, x1, y, w) => { let s = shade(x0, y + .2, x1 - x0, w); const n = 10, X = i => x0 + (x1 - x0) * i / n, Zz = i => 6 + Math.sin(i / n * Math.PI) * 58; const rl = yy => { let q = ''; for (let i = 0; i <= n; i++) q += (i ? 'L' : 'M') + iso(X(i), yy, Zz(i) + 44).join(' '); let v = ''; for (let i = 0; i <= n; i += 2) v += L([X(i), yy, Zz(i)], [X(i), yy, Zz(i) + 44]); return line(v, INK, 6) + line(v, '#c26f62', 2.8) + line(q, INK, 8) + line(q, '#c26f62', 4); }; s += rl(y); for (let i = 0; i < n; i++) s += face(P([X(i), y, Zz(i)], [X(i + 1), y, Zz(i + 1)], [X(i + 1), y + w, Zz(i + 1)], [X(i), y + w, Zz(i)]), i % 2 ? '#dcb18a' : '#e6c09b', { w: 2 }); const lo = [], hi = []; for (let i = 0; i <= n; i++) { hi.push(iso(X(i), y + w, Zz(i))); lo.unshift(iso(X(i), y + w, Math.max(0, Zz(i) - 16))); } return s + poly([...hi, ...lo], '#b98a6e') + rl(y + w); };
const rGrass = () => slab(ZT, ZT, EARTH, GRASS, grassMarks(0, 0, 1.2, ZT, 4) + grassMarks(5.2, 0, 1.2, ZT, 3));
def('river', 'River', 'Nature', ZT, ZT, 60, () => rGrass() + riverArt() + rim(ZT, ZT) + rock(1.1, 2.2, .6) + rock(5.4, 4.6, .7) + reeds(5.3, 1.4) + g(.6, 4.6, 0, T.bush, .8));
def('riverbend', 'River bend', 'Nature', ZT, ZT, 60, () => { const arc = r => Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return [ZT - Math.cos(a) * r, Math.sin(a) * r]; }); const O = arc(5), I = arc(1.4), M = k => pathOf([...arc(5 - k), ...arc(1.4 + k).reverse()].map(p => iso(...p))) + 'Z', E = q => pathOf(q.map(p => iso(...p)));
  return slab(ZT, ZT, EARTH, GRASS, grassMarks(0, 1, 2, 5, 7)) + `<path d="${M(-.28)}" fill="${SAND}"/><path d="${M(0)}" fill="${SHOAL}"/><path d="${M(.3)}" fill="${SEA}"/>` + [[.35, 3], [.8, 3.4], [1.2, 2.9]].map(([a, r]) => g(ZT - Math.cos(a) * r, Math.sin(a) * r, 0, line('M-20 -4q10 -8 20 0t20 0', '#ffffff', 3.4))).join('') + line(E(O) + E(I), INK, 2.4) + rim(ZT, ZT) + rock(1.6, 4.7, .8) + g(.9, 5.6, 0, T.bush, .8) + pine(1, 1.4, .7) + reeds(5.6, .9); });
def('riverbridge', 'River with bridge', 'Nature', ZT, ZT, 130, () => rGrass() + flat(FT(0, 2.5, 1, 3.9), '#f0dfc4') + flat(FT(5.4, 2.5, ZT, 3.9), '#f0dfc4') + riverArt() + rim(ZT, ZT) + bridge(.7, 5.7, 2.5, 1.4) + reeds(1.3, 5.2) + rock(5.5, 5.4, .6));

/* sea and shore */
const coast = (x0, x1, y, amp, seed, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y + Math.sin(t * (x1 - x0) * .7 + seed) * amp * Math.min(1, t * 8, (1 - t) * 8)]; });
/* shore bands from sand to open water, running along x */
function shore(x0, x1, y, y1, seed = 0) { const n = Math.round((x1 - x0) * 2.4), band = (o, c) => `<path d="${pathOf([...coast(x0, x1, y + o, .3, seed, n), [x1, y1], [x0, y1]].map(p => iso(p[0], p[1])))}Z" fill="${c}"/>`, foam = (o, w, a) => `<path d="${pathOf(coast(x0, x1, y + o, .3, seed, n).map(p => iso(...p)))}" fill="none" stroke="${FOAM}" stroke-width="${w}" stroke-linecap="round" opacity="${a}"/>`; return band(-.45, WET) + band(0, SHOAL) + foam(.05, 9, 1) + band(1.1, SEA) + foam(.75, 4, .9) + foam(1.7, 4, .55); }
const castle = (x, y) => blob(x, y, 40) + g(x, y, 0, [[-22, 0, 34], [22, 0, 34], [0, -8, 52]].map(q => form(`M${q[0] - 13} ${q[1]}V${q[1] - q[2]}h6v6h5v-6h5v6h5v-6h5V${q[1]}Q${q[0]} ${q[1] + 6} ${q[0] - 13} ${q[1]}Z`, '#e8cf9c', { w: 2.4 })).join('') + form('M-32 8V-14H32V8Q0 18 -32 8Z', '#e8cf9c', { w: 2.4 }) + form('M-7 12V0Q0 -9 7 0V12Z', '#b98a5e', { w: 2 }) + line('M0 -58V-82', INK, 2.6) + form('M0 -82l18 6l-18 7Z', '#c26f62', { w: 2 }));
const hut = (x, y, c) => place(x, y, shade(1.5, .2, .4, 1.2) + walls(1.5, 1.4, 120, CREAM, { bare: 1, li: [.15, .55, .95, 1.35].map(q => flat(FL(q, q + .2, 0, 120, 1.4), c)).join(''), ri: [.15, .55, .95].map(q => flat(FR(q, q + .2, 0, 120, 1.5), dk(c, .14))).join('') }) + face(FL(.4, 1.1, 0, 96, 1.4), CREAM) + face(FL(.46, 1.04, 0, 90, 1.4), c) + gableF(1.5, 1.4, 120, 62, c, CREAM, { k: .14 }));
const beachBall = (x, y) => blob(x, y, 18) + g(x, y, 0, `<g transform="scale(1.1)">${TOY[0]}</g>`);
const starfish = (x, y, c = '#e5a08a') => g(x, y, 0, form('M0 -11L4 -3L12 -3L6 3L8 10L0 6L-8 10L-6 3L-12 -3L-4 -3Z', c, { w: 2 }));
const beachStuff = () => hut(.5, .5, '#8dbdb8') + hut(2.3, .5, '#d98d94') + hut(4.1, .5, '#eec27e') + blob(8.7, .9, 40) + g(8.7, .9, 0, palmArt) + blob(9.4, 2.2, 36) + g(9.4, 2.2, 0, palmArt, .85) + g(6.5, .9, 0, [['#8dbdb8', -16], ['#e5a08a', 6], ['#eec27e', 28]].map(q => form(`M${q[1]} 0C${q[1] - 14} -40 ${q[1] - 8} -90 ${q[1] + 4} -104C${q[1] + 16} -88 ${q[1] + 20} -40 ${q[1] + 8} 0Z`, q[0], { w: 2.4, in: line(`M${q[1] + 4} -104V0`, CREAM, 4) })).join('')) + towel(2.2, 2.7, '#d98d94') + parasol(1.8, 3, '#7fa3bf') + towel(5.2, 2.6, '#7fa3bf') + towel(6.2, 2.6, '#a9b98a') + parasol(7.2, 2.9, '#c26f62') + castle(3.7, 3.9) + beachBall(8.3, 3.8) + starfish(1, 4.4) + starfish(6.3, 4.6, '#eec27e') + person({ ...C.PRESETS[6], carry: false, bag: 'none' }, 5, 3.9, 0, { dir: 'SE' });
def('beach', 'Beach', 'Nature', 10, 8, 270, () => slab(10, 8, '#d8bf92', SAND, shore(0, 10, 5, 8, 1) + wavelets(0, 6.2, 10, 1.7, 5)) + rim(10, 8) + beachStuff() + place(6.4, 6.4, rowboat('#c26f62')), { top: beachStuff });
const buoy = (x, y) => g(x, y, 0, `<ellipse cx="0" cy="2" rx="30" ry="13" fill="#ffffff" opacity=".6"/>` + form('M-18 0L-9 -44H9L18 0Q0 10 -18 0Z', '#c26f62', { w: 2.6, in: `<path d="M-20 -26H20V-12H-20Z" fill="${CREAM}"/>` }) + line('M0 -44V-56', INK, 3) + dot(0, -59, 6, INK) + dot(0, -59, 4, '#ffe7a8'));
const fish = (x, y) => g(x, y, 0, `<ellipse cx="4" cy="6" rx="34" ry="12" fill="#ffffff" opacity=".6"/>` + form('M-30 -6C-20 -40 14 -52 34 -26C18 -24 4 -14 -6 2Z', '#7fa3bf', { w: 2.6, in: `<path d="M-30 0C-14 -20 10 -30 36 -22L0 14Z" fill="${CREAM}"/>` }) + form('M2 -40l-6 -14l18 10Z', '#6d86ab', { w: 2.2 }) + dot(22, -30, 2.4, INK) + line('M-40 6q8 -10 14 0M24 8q8 -10 14 0', '#ffffff', 4));
const whale = (x, y) => g(x, y, 0, `<ellipse cx="0" cy="16" rx="150" ry="44" fill="#ffffff" opacity=".35"/>` + form('M-150 -60C-140 -92 -112 -84 -110 -62C-94 -84 -70 -76 -76 -54C-84 -36 -104 -40 -112 -44C-108 -16 -92 -8 -76 -18C-50 -70 20 -92 74 -66C116 -46 126 -10 112 16C60 40 -40 40 -92 18C-122 4 -134 -26 -132 -46C-142 -46 -152 -50 -150 -60Z', '#6f93b5', { w: 3.2, shade: 'M-100 -8C-20 10 60 6 130 -20V60H-140Z', shadeC: '#dfe8ee' }) + line('M20 26C28 6 60 0 104 -2', dk('#6f93b5', .4), 2.6) + dot(76, -18, 4.5, INK) + form('M6 14C-6 34 -30 42 -44 34C-36 22 -22 8 -8 4Z', '#5f82a4', { w: 2.6 }) + line('M34 -80C32 -110 14 -118 4 -108M34 -80C36 -112 54 -120 64 -108M34 -80V-116', '#ffffff', 7) + line('M-130 24q18 -12 36 0t36 0M50 34q18 -12 36 0t36 0', '#ffffff', 5));
def('sea', 'Sea', 'Nature', 8, 8, 270, () => slab(8, 8, '#7db4c0', SEA, wavelets(0, 0, 8, 8, 15) + flat(smooth(ring(2.2, 5.8, 1.6, 1, 1, 4)), SHOAL, .7) + flat(smooth(ring(6, 2, 1.3, .9, 1, 2)), SHOAL, .7)) + buoy(1.6, 2.2) + place(3.4, 2.8, sailboat()) + fish(5.6, 6.3) + g(2.2, 6.4, 0, line('M-16 -30q8 -10 16 0q8 -10 16 0', INK, 3)));
def('ocean', 'Ocean', 'Nature', 10, 10, 330, () => slab(10, 10, '#4f86a8', DEEP, flat(smooth(ring(6.6, 6.2, 3, 2.4, 1, 6)), '#528fb0') + wavelets(0, 0, 10, 10, 22, '#9cc9dc', 1.3)) + place(1.6, 1.2, ferry()) + whale(5.8, 6.2) + g(8.6, 3.4, 0, line('M-22 -40q11 -14 22 0q11 -14 22 0', INK, 3.4)));
function islandTop() {
  const S = k => smooth(ring(5, 4.8, 3.5, 3, k, 2)); let s = `<path d="${S(1.28)}" fill="${SHOAL}"/><path d="${S(1.1)}" fill="none" stroke="${FOAM}" stroke-width="7"/>` + face(S(1), SAND, { w: 2.8, in: `<path d="${S(.97)}" fill="none" stroke="${WET}" stroke-width="14"/>` }) + face(smooth(ring(4.7, 4.3, 2.4, 1.9, 1, 5)), GRASS, { w: 2.4 });
  s += peak(2.6, 2.4, 6.6, 5.4, 4.5, 3.6, 170, '#a3bb8a', 0, 41) + place(5.2, 4.6, `<g>${box(.05, .05, 0, .1, .1, 24, DARK) + box(1.4, 1.3, 0, .1, .1, 24, DARK) + box(.05, 1.3, 0, .1, .1, 24, DARK)}<g transform="translate(0 -22)">${box(0, 0, 0, 1.6, 1.5, 7, WOOD) + `<g transform="translate(0 -7)">${walls(1.5, 1.4, 92, '#e0b48f', { bare: 1 }) + face(FL(.45, 1.05, 0, 76, 1.4), DARK) + gable(1.5, 1.4, 92, 78, '#d9bc7a', '#e0b48f')}</g>`}</g></g>`);
  for (const p of [[2.7, 3.2, .85], [2.5, 5.2, 1], [3.6, 6.3, .8], [7.3, 3.4, .95], [7.6, 5, .75]]) s += blob(p[0], p[1], 34) + g(p[0], p[1], 0, palmArt, p[2]);
  const x = iso(4.6, 7); return s + line(`M${x[0] - 14} ${x[1] - 8}l28 16M${x[0] + 14} ${x[1] - 8}l-28 16`, '#c26f62', 6) + rock(7.9, 6.1, .7) + starfish(5.8, 7.1) + jetty(6.6, 7, 1.7) + place(7.8, 7.6, rowboat()) + g(3.4, 5.6, 0, T.bush, .7);
}
land('island', 'Island', 10, 10, 330, () => slab(10, 10, '#7db4c0', SEA, wavelets(0, 0, 10, 10, 18)), islandTop);

/* a second, larger park */
const gazebo = (x, y) => place(x, y, shade(0, .2, 2.4, 2.2) + box(0, 0, 0, 2.2, 2.2, 14, CREAM) + [[.05, .05], [2, .05], [.05, 2]].map(p => box(p[0], p[1], 14, .14, .14, 150, CREAM)).join('') + `<g transform="translate(0 -14)">${Town.art.benchAt(.3, .3)}</g>` + box(2, 2, 14, .14, .14, 150, CREAM) + face(P([-.25, 2.45, 160], [2.45, 2.45, 160], [1.1, 1.1, 262]), '#8dbdb8', { in: line(L([.6, 2.45, 160], [1.1, 1.1, 262]) + L([1.6, 2.45, 160], [1.1, 1.1, 262]), '#5f9b98', 2) }) + face(P([2.45, -.25, 160], [2.45, 2.45, 160], [1.1, 1.1, 262]), '#6fa19e', { in: line(L([2.45, .6, 160], [1.1, 1.1, 262]) + L([2.45, 1.6, 160], [1.1, 1.1, 262]), '#4f8280', 2) }) + dot(...iso(1.1, 1.1, 268), 8, INK) + dot(...iso(1.1, 1.1, 268), 5.6, '#eec27e'));
function gardenTop() {
  const sand = '#f0dfc4', p = iso(4.6, 3.6); let s = flat(FT(4, 0, 5.2, 7), sand) + flat(FT(0, 3, 9, 4.2), sand) + `<ellipse cx="${p[0]}" cy="${p[1]}" rx="190" ry="95" fill="${sand}"/>` + rim(9, 7);
  s += [[.7, .8, 'blossom'], [2.2, .6, 'blossom'], [6, .7, 'oak'], [8.3, .8, 'maple']].map(q => blob(q[0], q[1], 40) + g(q[0], q[1], 0, T[q[2]])).join('') + bed(.5, 2.2, 2.6, .55) + bed(6.3, 2.1, 2.3, .55) + gazebo(3.5, 2.5);
  s += water(k => ring(1.9, 5.7, 1.4, .95, k, 3), '') + duck(1.8, 5.6, .8) + lily(2.6, 5.8, 1) + reeds(.6, 5.4) + bed(6.1, 4.6, 2.5, .55) + Town.art.benchAt(6.2, 5.5) + Town.art.hedge(5.6, 6.5, 3.1, .3, 30) + lamp(8.7, 4.4) + g(8.5, 5.9, 0, T.bush, .9) + g(3.4, 6.6, 0, T.bush, .8);
  return s + person({ ...C.PRESETS[3], carry: false }, 7.3, 3.8, 0, { dir: 'SW' }) + person({ ...C.PRESETS[4], carry: false }, 2.4, 3.8, 0, { dir: 'SE' });
}
def('garden', 'Garden park', 'Nature', 9, 7, 320, () => slab(9, 7, EARTH, GRASS, grassMarks(0, 0, 9, 7, 14)) + gardenTop() , { top: gardenTop });

const api = { art: { ambulance, policeCar, sailboat, rowboat, ferry, bridge, palmArt, pine, rock, reeds, duck, lily, hut, parasol, towel, castle, beachBall, starfish, buoy, fish, whale, lighthouse, shore, coast, wavelets, grassMarks, smooth, ring, pathOf, stream, bank, flow, jetty, rnd, railL, railR, islandTop, gableF, prism, fence, rim }, C: { GRASS, SAND, WET, SEA, SHOAL, DEEP, FOAM, EARTH } };
if (node) module.exports = api; else root.World = api;
})(typeof window !== 'undefined' ? window : globalThis);
