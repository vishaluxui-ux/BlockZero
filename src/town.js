/* BlockZero town kit. Every asset stands on its own tile footprint (w x d) in the shared iso space,
   with its open sides facing y+ (down-left) and x+ (down-right).
   Town.asset(id, { night }) gives SVG text; Town.svg(id, o) a whole file. */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room, B = node ? require('./building.js') : root.Building;
const { form, line, dot, cloud, mix, dk, lt, INK } = C.lib, { iso, box, P, L, face } = R, { GOODS, person, stool, pot, tuft, flower, blob, esc } = B.kit;
const CREAM = '#fbf0df', WOOD = '#c98d70', DARK = '#96694a', STEEL = '#8c98a3', LEAF = ['#a9c08a', '#8fae7c', '#7f9b7c'], GLOW = '#ffdc93', SKY = '#a9d0d8', SH = '#5d4a6b';
let night = false;
const glass = (on = true) => night ? (on ? GLOW : '#6f7fa6') : SKY;
const keep = s => '\u0001' + s + '\u0002';
const FL = (x1, x2, z1, z2, y) => P([x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]);
const FR = (y1, y2, z1, z2, x) => P([x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]);
const FT = (x1, y1, x2, y2, z = 0) => P([x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]);
const flat = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const shade = (x, y, w, d, z = 0) => flat(FT(x, y, x + w, y + d, z), SH, .2);
const g = (x, y, z, s, k = 1) => { const p = iso(x, y, z); return `<g transform="translate(${p[0]} ${p[1]}) scale(${k})">${s}</g>`; };
/* flat art on a wall: onL faces down-left, onR faces down-right */
const onL = (x, y, z, s) => { const p = iso(x, y, z); return `<g transform="matrix(1 .5 0 1 ${p[0]} ${p[1]})">${s}</g>`; };
const onR = (x, y, z, s) => { const p = iso(x, y, z); return `<g transform="matrix(1 -.5 0 1 ${p[0]} ${p[1]})">${s}</g>`; };
const text = (t, size, c = CREAM, o = {}) => `<text text-anchor="middle" y="${o.y || 0}" x="${o.x || 0}" font-family="'Mochiy Pop One','M PLUS Rounded 1c',sans-serif" font-size="${size}" fill="${c}"${o.plain ? '' : ` stroke="${INK}" stroke-width="${o.w || size / 7}" stroke-linejoin="round" paint-order="stroke"`}>${esc(t)}</text>`;
function cyl(x, y, z, r, h, c, o = {}) {
  const p = iso(x, y, z), a = r * 99, b = r * 49.5, t = (o.r2 ?? r) * 99, u = t / 2;
  return form(`M${p[0] - a} ${p[1]}A${a} ${b} 0 0 0 ${p[0] + a} ${p[1]}L${p[0] + t} ${p[1] - h}A${t} ${u} 0 0 0 ${p[0] - t} ${p[1] - h}Z`, c, { w: 2.6, shade: `M${p[0] + a * .25} ${p[1] - h - 90}H${p[0] + a + 40}V${p[1] + 80}H${p[0] + a * .25}Z`, in: o.in }) + form(`M${p[0] - t} ${p[1] - h}a${t} ${u} 0 1 1 ${2 * t} 0a${t} ${u} 0 1 1 ${-2 * t} 0Z`, o.top || lt(c, .4), { w: 2.6 });
}
/* push a side profile (points left to right over the top) from y0 to y1 */
function extrude(pts, y0, y1, c, o = {}) {
  let s = ''; for (let i = 0; i < pts.length - 1; i++) { const [a, z] = pts[i], [b, q, col] = pts[i + 1]; if (70 * (b - a) - (q - z) > .01) { const steep = Math.max(0, Math.min(1, (z - q) / 70 / Math.max(.05, b - a) * .5)); s += face(P([a, y0, z], [b, y0, q], [b, y1, q], [a, y1, z]), col || (q < z && b - a < .5 ? dk(c, .16) : mix(lt(c, .35), dk(c, .14), steep)), { w: 2.4 }); } }
  return s + face(P(...pts.map(p => [p[0], y1, p[1]])), o.side || c, { in: o.in, w: 2.4 });
}
const wheel = (x, y, r = 17) => onL(x, y, r, dot(0, 0, r + 1.4, INK) + dot(0, 0, r - 2, '#5c5358') + dot(0, 0, r * .45, '#d8d2d6'));

/* ---- building helpers ---- */
const bricks = (side, a, b, z1, z2, at, c, n = 9) => { let s = ''; for (let i = 0; i < n; i++) { const t = a + ((i * .618 + .13) % 1) * (b - a - .4), z = z1 + ((i * .377 + .21) % 1) * (z2 - z1); s += side === 'L' ? line(L([t, at, z], [t + .32, at, z]), dk(c, .26), 2) : line(L([at, t, z], [at, t + .32, z]), dk(c, .3), 2); } return s; };
/* plain block: walls with a plinth and an eave shadow */
function walls(w, d, h, c, o = {}) {
  const z = o.z || 0, r = dk(c, .12), pl = o.plinth;
  return face(FL(0, w, z, z + h, d), c, { in: (o.bare ? '' : bricks('L', 0, w, z + 30, z + h - 20, d, c)) + (pl ? flat(FL(0, w, z, z + 24, d), pl) + line(L([0, d, z + 24], [w, d, z + 24]), INK, 2) : '') + flat(FL(0, w, z + h - 14, z + h, d), SH, .14) + (o.li || '') }) +
    face(FR(0, d, z, z + h, w), r, { in: (o.bare ? '' : bricks('R', 0, d, z + 30, z + h - 20, w, r)) + (pl ? flat(FR(0, d, z, z + 24, w), dk(pl, .18)) + line(L([w, 0, z + 24], [w, d, z + 24]), INK, 2) : '') + flat(FR(0, d, z + h - 14, z + h, w), SH, .14) + (o.ri || '') });
}
/* flat roof with a rim; put things on it through `on` */
function flatRoof(w, d, z, on = '', rim = CREAM, fl = '#e6d3c1') {
  let t = ''; for (let i = 1; i < w; i++) t += line(L([i, 0, z], [i, d, z]), dk(fl, .1), 1.6); for (let i = 1; i < d; i++) t += line(L([0, i, z], [w, i, z]), dk(fl, .1), 1.6);
  return face(FT(0, 0, w, d, z), fl, { in: t }) + face(FL(0, w, z, z + 26, .16), dk(rim, .05)) + face(FR(0, d, z, z + 26, .16), dk(rim, .12)) + face(P([0, 0, z + 26], [w, 0, z + 26], [w, .16, z + 26], [.16, .16, z + 26], [.16, d, z + 26], [0, d, z + 26]), lt(rim, .3)) + on + box(0, d - .16, z, w, .16, 26, rim) + box(w - .16, 0, z, .16, d, 26, rim);
}
/* gable roof, ridge along x */
function gable(w, d, z, rh, c, wall, o = {}) {
  const k = .32, m = d / 2; let t = '';
  for (let i = 1; i < 7; i++) { const f = i / 7; t += line(L([-k, d + k - (m + k) * f, z - 16 + (rh + 16) * f], [w + k, d + k - (m + k) * f, z - 16 + (rh + 16) * f]), dk(c, .3), 1.8); }
  for (let i = 0; i < 26; i++) { const f = (i % 6) / 7, x = ((i * 1.37) % (w + .4)) - .2, a = d + k - (m + k) * f, b = d + k - (m + k) * (f + 1 / 7), q = z - 16 + (rh + 16) * f; t += line(L([x, a, q], [x, b, q + (rh + 16) / 7]), dk(c, .3), 1.8); }
  const E = [w + k, d + k, z - 16], T = [w + k, m, z + rh], F = [w + k, -k, z - 16], dn = (p, h = 16) => [p[0], p[1], p[2] - h];
  return face(P([w, 0, z], [w, d, z], [w, m, z + rh]), dk(wall, .12), { in: o.gin || '' }) + face(P(T, F, dn(F), dn(T)), dk(c, .3)) + face(P([-k, d + k, z - 16], E, T, [-k, m, z + rh]), c, { in: t }) + face(P(E, T, dn(T), dn(E)), dk(c, .3)) + face(P([-k, d + k, z - 16], E, dn(E, 9), [-k, d + k, z - 25]), dk(c, .2));
}
const mull = (a, c = CREAM) => line(a, INK, 6) + line(a, c, 2.4);
function winL(x1, x2, z1, z2, y, o = {}) {
  const m = (x1 + x2) / 2, zm = (z1 + z2) / 2 + 10; let s = face(FL(x1 - .08, x2 + .08, z1 - 8, z2 + 8, y), o.frame || CREAM) + face(FL(x1, x2, z1, z2, y), glass(o.on !== false), { in: (night ? '' : flat(P([x1 + .1, y, z1 - 30], [x1 + .35, y, z1 - 30], [x2, y, z2 + 20], [x2 - .25, y, z2 + 20]), '#ffffff', .4)) + (o.curtain ? flat(FL(x1, x1 + .22, z1, z2, y), o.curtain) + flat(FL(x2 - .22, x2, z1, z2, y), o.curtain) : '') + (o.in ? keep(o.in) : '') });
  if (!o.open) s += mull(L([m, y, z1], [m, y, z2]) + L([x1, y, zm], [x2, y, zm]), o.frame);
  if (o.box) { s += box(x1 - .1, y, z1 - 30, x2 - x1 + .2, .26, 20, WOOD); for (let i = 0; i < 4; i++) s += g(x1 + .08 + i * (x2 - x1 - .1) / 3, y + .13, z1 - 12, tuft(i % 2 ? ['#e5a08a', '#d98d94', '#eec27e'][(i + (o.box | 0)) % 3] : LEAF[i % 3], 9)); }
  return s;
}
function winR(y1, y2, z1, z2, x, o = {}) {
  const m = (y1 + y2) / 2, zm = (z1 + z2) / 2 + 10; let s = face(FR(y1 - .08, y2 + .08, z1 - 8, z2 + 8, x), o.frame || CREAM) + face(FR(y1, y2, z1, z2, x), glass(o.on !== false), { in: (night ? '' : flat(P([x, y2 - .1, z1 - 30], [x, y2 - .35, z1 - 30], [x, y1, z2 + 20], [x, y1 + .25, z2 + 20]), '#ffffff', .4)) + (o.curtain ? flat(FR(y1, y1 + .22, z1, z2, x), o.curtain) + flat(FR(y2 - .22, y2, z1, z2, x), o.curtain) : '') + (o.in ? keep(o.in) : '') });
  if (!o.open) s += mull(L([x, m, z1], [x, m, z2]) + L([x, y1, zm], [x, y2, zm]), o.frame);
  if (o.box) { s += box(x, y1 - .1, z1 - 30, .26, y2 - y1 + .2, 20, WOOD); for (let i = 0; i < 4; i++) s += g(x + .13, y1 + .08 + i * (y2 - y1 - .1) / 3, z1 - 12, tuft(i % 2 ? ['#e5a08a', '#d98d94', '#eec27e'][i % 3] : LEAF[i % 3], 9)); }
  return s;
}
const doorL = (x, y, c, w = 1.1, h = 196) => face(FL(x - .08, x + w + .08, 0, h + 9, y), CREAM) + face(FL(x, x + w, 0, h, y), c) + face(FL(x + .16, x + w - .16, 70, h - 18, y), glass(), {}) + dot(...iso(x + w - .1, y, 56), 4, '#eec27e') + box(x - .12, y, 0, w + .24, .36, 8, '#d8c6ba');
const doorR = (y, x, c, w = 1.1, h = 196) => face(FR(y - .08, y + w + .08, 0, h + 9, x), CREAM) + face(FR(y, y + w, 0, h, x), dk(c, .08)) + face(FR(y + .16, y + w - .16, 70, h - 18, x), glass(), {}) + dot(...iso(x, y + .1, 56), 4, '#eec27e') + box(x, y - .12, 0, .36, w + .24, 8, '#d8c6ba');
function awnL(x1, x2, y, z, c, o = {}) {
  const n = o.n || Math.round((x2 - x1) / .45), st = (x2 - x1) / n, dp = o.d || .85, dr = o.dr || 48; let a = '', v = flat(FL(x1, x2, z - 100, z - 20, y), SH, .16);
  for (let i = 0; i < n; i++) a += flat(P([x1 + i * st, y, z], [x1 + (i + 1) * st, y, z], [x1 + (i + 1) * st, y + dp, z - dr], [x1 + i * st, y + dp, z - dr]), i % 2 ? CREAM : c);
  v += face(P([x2, y, z], [x2, y + dp, z - dr], [x2, y, z - dr]), dk(c, .3)) + face(P([x1, y, z], [x2, y, z], [x2, y + dp, z - dr], [x1, y + dp, z - dr]), CREAM, { in: a });
  for (let i = 0; i < n; i++) { const p = iso(x1 + i * st, y + dp, z - dr), q = iso(x1 + (i + 1) * st, y + dp, z - dr); v += form(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}v13C${q[0]} ${q[1] + 27} ${p[0]} ${p[1] + 27} ${p[0]} ${p[1] + 13}Z`, i % 2 ? dk(CREAM, .06) : dk(c, .08), { w: 2.4 }); }
  return v;
}
function awnR(y1, y2, x, z, c, o = {}) {
  const n = o.n || Math.round((y2 - y1) / .45), st = (y2 - y1) / n, dp = o.d || .85, dr = o.dr || 48; let a = '', v = flat(FR(y1, y2, z - 100, z - 20, x), SH, .16);
  for (let i = 0; i < n; i++) a += flat(P([x, y1 + i * st, z], [x, y1 + (i + 1) * st, z], [x + dp, y1 + (i + 1) * st, z - dr], [x + dp, y1 + i * st, z - dr]), i % 2 ? CREAM : c);
  v += face(P([x, y2, z], [x + dp, y2, z - dr], [x, y2, z - dr]), dk(c, .3)) + face(P([x, y1, z], [x, y2, z], [x + dp, y2, z - dr], [x + dp, y1, z - dr]), CREAM, { in: a });
  for (let i = n - 1; i >= 0; i--) { const p = iso(x + dp, y1 + (i + 1) * st, z - dr), q = iso(x + dp, y1 + i * st, z - dr); v += form(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}v13C${q[0]} ${q[1] + 27} ${p[0]} ${p[1] + 27} ${p[0]} ${p[1] + 13}Z`, i % 2 ? dk(CREAM, .1) : dk(c, .16), { w: 2.4 }); }
  return v;
}
const board = (x, y, z, w, h, t, c, size, o = {}) => box(x, y, z, w, .18, h, c, { li: line(L([x, y + .18, z + 6], [x + w, y + .18, z + 6]) + L([x, y + .18, z + h - 6], [x + w, y + .18, z + h - 6]), lt(c, .5), 2) }) + keep(onL(x + w / 2, y + .18, z + h / 2 - size * .36, text(t, size, o.c)));
const acUnit = (x, y, z, w = .9, d = .7, h = 44) => box(x, y, z, w, d, h, '#ece4e0') + (() => { const p = iso(x + w / 2, y + d / 2, z + h); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="26" ry="13" fill="#b9b3ba" stroke="${INK}" stroke-width="2.200"/>` + line(`M${p[0] - 18} ${p[1]}h36M${p[0]} ${p[1] - 9}v18`, INK, 1.8); })();
const steam = (x, y, z, k = 1) => g(x, y, z, `<g opacity=".85">${form(cloud(6, -26, 20, 16, 8, 8), '#f6f0ee', { w: 2.2 })}${form(cloud(26, -62, 27, 21, 9, 9), '#fbf6f3', { w: 2.2 })}${form(cloud(56, -104, 34, 25, 10, 10), '#ffffff', { w: 2.2 })}</g>`, k);
const crate = (x, y, z, c, fruit, w = .8, d = .6) => { let f = ''; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) f += g(x + .13 + i * (w - .2) / 3, y + .17 + j * (d - .3), z + 27, form('M-7.500 -4a7.500 7.500 0 1 1 15 0a7.500 7.500 0 1 1-15 0Z', fruit, { w: 1.8 }) + line('M-2 -10q1-4 4-4', '#7f9b7c', 2)); return box(x, y, z, w, d, 24, c, { t: dk(c, .3) }) + f; };

/* ================= buildings ================= */
const A = {};
const def = (id, name, group, w, d, h, draw, o = {}) => { A[id] = { id, name, group, w, d, h, draw, ...o }; };

def('office', 'Office', 'Buildings', 5, 5, 960, () => {
  const c = '#c3d0de', t = '#6d86ab'; let s = shade(5, .4, .8, 4.8) + walls(5, 5, 800, c, { plinth: t, bare: 1 });
  /* lobby */
  s += face(FL(.35, 4.65, 24, 190, 5), glass(), { in: keep(flat(FL(.35, 4.65, 24, 44, 5), '#e0b48f') + g(1, 5, 26, pot('#d98d94', LEAF[0]), 1.7) + g(4.2, 5, 26, pot('#8dbdb8', LEAF[1]), 1.7)) }) + mull([1.4, 3.6].map(x => L([x, 5, 24], [x, 5, 190])).join('') + L([.35, 5, 150], [4.65, 5, 150]));
  s += doorL(1.55, 5, t, .92, 160) + doorL(2.55, 5, t, .92, 160);
  s += face(FR(.35, 4.65, 24, 190, 5), glass()) + mull([1.4, 2.5, 3.6].map(y => L([5, y, 24], [5, y, 190])).join('') + L([5, .35, 150], [5, 4.65, 150]));
  for (let k = 0; k < 4; k++) { const z = 236 + k * 140; for (let i = 0; i < 4; i++) { const on = (k * 3 + i * 5) % 4 !== 0, x = .3 + i * 1.12; s += face(FL(x, x + 1.02, z, z + 96, 5), glass(on), { in: (night ? '' : flat(P([x + .1, 5, z - 20], [x + .35, 5, z - 20], [x + .9, 5, z + 110], [x + .65, 5, z + 110]), '#ffffff', .4)) + ((k + i) % 3 ? flat(FL(x, x + 1.02, z + 66 - (i % 2) * 20, z + 96, 5), CREAM) : '') }) + face(FR(x, x + 1.02, z, z + 96, 5), glass((k + i) % 3 !== 1), { in: (night ? '' : flat(P([5, x + .9, z - 20], [5, x + .65, z - 20], [5, x + .1, z + 110], [5, x + .35, z + 110]), '#ffffff', .4)) + ((k * 2 + i) % 3 ? '' : flat(FR(x, x + 1.02, z + 60, z + 96, 5), CREAM)) }); } s += box(-.06, 5, z - 22, 5.12, .12, 12, CREAM) + box(5, 0, z - 22, .12, 5.12, 12, CREAM); }
  s += box(1.3, 5, 196, 2.4, 1, 16, t) + keep(onL(2.5, 6, 200, text('', 1))) + g(.6, 5.5, 0, pot('#d98d94', LEAF[0]), 2) + g(4.4, 5.5, 0, pot('#d98d94', LEAF[1]), 2);
  s += flatRoof(5, 5, 800, acUnit(.5, .6, 800) + acUnit(1.7, .6, 800) + cyl(3.9, 1.1, 800, .6, 80, '#d8c6ba') + line(L([.9, 2.6, 800], [.9, 2.6, 940]), INK, 6) + line(L([.9, 2.6, 800], [.9, 2.6, 940]), STEEL, 2.6) + dot(...iso(.9, 2.6, 944), 6, '#c26f62') + acUnit(3.4, 2.6, 800, 1, .8, 38));
  return s + board(.7, 4.95, 826, 3.6, 70, 'Paperclip Co', t, 34);
});

def('bakery', 'Bakery', 'Buildings', 5, 4, 620, () => {
  const c = '#f3dcae', t = '#c26f62'; let s = shade(5, .4, .7, 3.8) + walls(5, 4, 350, c, { plinth: '#b98a6a' });
  s += winL(.4, 2.9, 70, 180, 4, { open: 1, in: flat(FL(.4, 2.9, 70, 84, 4), WOOD) + [0, 1, 2, 3, 4].map(i => g(.7 + i * .48, 4, 84, GOODS.bakery(i), 1.1)).join('') + flat(FL(.4, 2.9, 128, 134, 4), WOOD) + [2, 4, 0, 1, 5].map((q, i) => g(.7 + i * .48, 4, 134, GOODS.bakery(q), .9)).join('') }) + doorL(3.4, 4, t);
  s += awnL(.2, 4.8, 4, 236, t) + board(.5, 4, 244, 4, 44, 'Little Crumb', t, 29);
  s += winR(.5, 1.7, 90, 190, 5, { box: 1, curtain: CREAM }) + winR(2.3, 3.5, 90, 190, 5, { box: 1, curtain: CREAM });
  s += gable(5, 4, 350, 150, '#d08468', c) + onR(5, 2, 395, form('M-24 0a24 24 0 1 1 48 0a24 24 0 1 1-48 0Z', CREAM, { w: 2.4 }) + `<g transform="translate(0 9)">${GOODS.bakery(2)}</g>`);
  s += box(1, 2.4, 420, .7, .6, 130, '#b98a7c') + box(.92, 2.32, 550, .86, .76, 14, CREAM) + steam(1.35, 2.7, 560, .8);
  return s + crate(.1, 4.5, 0, WOOD, '#e0a868') + g(4.9, 4.5, 0, pot('#8dbdb8', LEAF[0]), 1.8) + g(5.6, 1.1, 0, GOODS.florist(0), 1.3);
});

def('grocery', 'Grocery shop', 'Buildings', 7, 5, 430, () => {
  const c = '#dfe5cd', t = '#7f9b7c', F = ['#c26f62', '#eec27e', '#a9b98a', '#e5a08a', '#b3a0c0'];
  const shelf = (put) => [60, 100, 140].map((z, k) => put(z, k)).join(''); let s = shade(7, .4, .8, 4.8) + walls(7, 5, 310, c, { plinth: t });
  s += winL(.35, 2.95, 46, 190, 5, { open: 1, in: shelf((z, k) => flat(FL(.35, 2.95, z - 6, z, 5), WOOD) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const p = iso(.55 + i * .32, 5, z); return form(`M${p[0] - 8} ${p[1]}v-${18 + (i + k) % 3 * 5}h16v${26 + (i + k) % 3 * 5}Z`, F[(i * 2 + k) % 5], { w: 1.8 }); }).join('')) });
  s += doorL(3.2, 5, t, .8, 180) + doorL(4.05, 5, t, .8, 180) + winL(5.05, 6.7, 46, 190, 5, { open: 1, in: shelf((z, k) => flat(FL(5, 6.7, z - 6, z, 5), WOOD) + [0, 1, 2, 3, 4].map(i => g(5.25 + i * .31, 5, z, dot(0, -9, 8, F[(i + k) % 5]) + dot(-1, -9, 8, F[(i + k * 2) % 5]))).join('')) });
  s += awnL(.15, 6.85, 5, 244, t, { d: 1 });
  s += onR(7, 2.5, 190, form('M-120 -60H120V60H-120Z', CREAM, { w: 2.6 }) + form('M-44 -4C-66 -44 -14 -58 0 -34C14 -58 66 -44 44 -4C34 34 14 40 0 32C-14 40 -34 34 -44 -4Z', '#c26f62', { w: 2.6, shade: 'M-80 -70H-26C-34 -20 -20 20 0 50H-80Z' }) + line('M0 -34q0 -14 10 -20', DARK, 5) + form('M8 -44q14 -18 32 -8q-12 18 -32 8Z', LEAF[1], { w: 2.2 }) + dot(-86, 0, 16, '#eec27e') + dot(86, 0, 16, '#e5a08a'));
  s += flatRoof(7, 5, 310, acUnit(.7, .7, 310) + acUnit(2, .7, 310) + box(4.4, .7, 310, 1.6, 1.4, 46, '#d8c6ba') + g(1, 3, 310, pot('#d98d94', LEAF[0]), 1.8));
  s += board(1, 4.95, 334, 5, 84, 'Green Basket', '#6f8f6e', 46);
  s += crate(.2, 5.35, 0, WOOD, '#c26f62') + crate(1.1, 5.35, 0, WOOD, '#eec27e') + crate(2, 5.35, 0, WOOD, '#a9b98a') + crate(.65, 5.4, 26, WOOD, '#e5a08a') + crate(5.2, 5.35, 0, WOOD, '#b3a0c0') + crate(6.1, 5.35, 0, WOOD, '#e0a868');
  return s + cart(7.35, 1) + cart(7.35, 1.6) + cart(7.35, 2.2);
});
const cart = (x, y) => blob(x + .2, y + .3, 22) + g(x + .2, y + .3, 0, line('M-16 -4V-20H18M14 0V-20', INK, 3.4) + dot(-16, -2, 4, INK) + dot(14, 3, 4, INK) + form('M-24 -52L20 -42L16 -20H-17Z', '#c7d3da', { w: 2.4, in: line('M-24 -42L20 -33M-22 -32L18 -26M-10 -50L-8 -18M4 -46L5 -18', INK, 1.5) }) + line('M-24 -52l-9 -7', INK, 5) + line('M-24 -52l-9 -7', '#c26f62', 2.4));

def('coffee', 'Coffee shop', 'Buildings', 4, 4, 560, () => {
  const c = '#abcfcb', t = '#8a6a58'; let s = shade(4, .4, .7, 3.8) + walls(4, 4, 320, c, { plinth: t });
  s += doorL(.35, 4, t) + winL(1.8, 3.7, 70, 190, 4, { open: 1, in: flat(FL(1.8, 3.7, 70, 82, 4), WOOD) + [0, 1, 3, 4].map((q, i) => g(2.1 + i * .45, 4, 82, GOODS.cafe(q), 1.15)).join('') + [2.2, 3.2].map(x => { const p = iso(x, 4, 190); return line(`M${p[0]} ${p[1]}v18`, INK, 2) + dot(p[0], p[1] + 26, 9, '#ffe7a8'); }).join('') });
  s += winR(.5, 3.4, 70, 190, 4, { open: 1, in: flat(FR(.5, 3.4, 70, 92, 4), WOOD) }) + mull(L([4, 1.95, 70], [4, 1.95, 190])) + awnR(.3, 3.7, 4, 246, t) + awnL(.1, 3.9, 4, 246, t) + board(.3, 4, 256, 3.4, 48, 'Slow Drip', t, 32);
  s += flatRoof(4, 4, 320, g(.6, 3.2, 320, pot('#d98d94', LEAF[0]), 1.6) + g(3.3, .7, 320, pot('#eec27e', LEAF[1]), 1.6) +
    g(2, 2.2, 320, '<ellipse cx="0" cy="4" rx="92" ry="34" fill="#5d4a6b" opacity=".2"/>' + form('M-92 -8Q-92 -26 0 -26Q92 -26 92 -8Q80 16 0 16Q-80 16 -92 -8Z', CREAM, { w: 3 }) + line('M56 -84C104 -92 104 -34 46 -40', INK, 17) + line('M56 -84C104 -92 104 -34 46 -40', CREAM, 10) + form('M-66 -110H66C68 -60 50 -10 28 -4Q0 4 -28 -4C-50 -10 -68 -60 -66 -110Z', CREAM, { w: 3, shade: 'M-90 -130H-30C-34 -70 -24 -20 0 20H-90Z', in: '<path d="M-70 -74Q0 -56 70 -74V-52Q0 -34 -70 -52Z" fill="#8dbdb8"/>' }) + form('M-66 -110a66 20 0 1 1 132 0a66 20 0 1 1-132 0Z', dk(CREAM, .06), { w: 3 }) + form('M-54 -109a54 14 0 1 1 108 0a54 14 0 1 1-108 0Z', '#a9795c', { w: 2.2, in: line('M-24 -108q14 -9 26 0t24 -2', '#e9c9a2', 5) }) + line('M-22 -140q-14 -16 0 -30t0 -30M10 -140q-14 -16 0 -30t0 -30', '#fffaf2', 7)));
  s += umbrella(.9, 5, '#d98d94') + stool(4.75, .8, '#d98d94') + stool(4.75, 2.6, '#d98d94');
  const p = iso(4.8, 1.7); return s + blob(4.8, 1.7, 30) + line(`M${p[0]} ${p[1]}v-56`, INK, 8) + line(`M${p[0]} ${p[1]}v-56`, DARK, 3.6) + g(4.8, 1.7, 58, form('M-32 0a32 16 0 1 1 64 0v5a32 16 0 1 1-64 0Z', CREAM, { w: 2.6 }) + `<g transform="translate(-6 2)">${GOODS.cafe(1)}</g>`);
});
const umbrella = (x, y, c) => stool(x - .55, y + .15, WOOD) + g(x, y, 0, line('M0 0V-190', INK, 7) + line('M0 0V-190', DARK, 3) + form('M-30 -56a30 15 0 1 1 60 0v5a30 15 0 1 1-60 0Z', CREAM, { w: 2.6 }) + `<g transform="translate(-10 -54) scale(.9)">${GOODS.cafe(1)}</g>` + form('M-84 -146Q-60 -196 0 -204Q60 -196 84 -146Q64 -128 42 -138Q22 -122 0 -134Q-22 -122 -42 -138Q-64 -128 -84 -146Z', CREAM, { w: 2.8, shade: 'M-100 -210H-34L-60 -110H-100Z', in: `<path d="M0 -204Q-34 -180 -42 -120H0ZM0 -204Q60 -190 90 -130L42 -120Q34 -180 0 -204Z" fill="${c}"/>` }) + dot(0, -205, 5, INK)) + stool(x + .55, y - .05, WOOD);

const TOY = [form('M-16 -14a16 16 0 1 1 32 0a16 16 0 1 1-32 0Z', '#c26f62', { w: 2.2, in: '<path d="M-20 -20H20V-9H-20Z" fill="#fbf0df"/>' }),
  form('M-14 0V-22H14V0Z', '#8dbdb8', { w: 2.2 }) + form('M-11 -24V-44H11V-24Z', '#b9c6cc', { w: 2.2 }) + dot(-4, -35, 2.6, INK) + dot(5, -35, 2.6, INK) + line('M0 -44v-8', INK, 2.4) + dot(0, -54, 3, '#c26f62') + dot(0, -11, 4, '#eec27e'),
  form('M-18 0V-16H0V0Z', '#eec27e', { w: 2 }) + form('M2 0V-16H20V0Z', '#7fa3bf', { w: 2 }) + form('M-8 -18V-34H10V-18Z', '#d98d94', { w: 2 }),
  form('M-20 -4V-22H4V-34H20V-4Z', '#7f9b7c', { w: 2.2 }) + form('M-15 -22V-34H-6V-22Z', '#c26f62', { w: 2 }) + dot(-11, -3, 6, INK) + dot(11, -3, 6, INK)];
const bear = form('M-74 -118a26 26 0 1 1 46 -18M28 -136a26 26 0 1 1 46 18', '#c98d5e', { w: 3 }) + form('M-84 -76C-84 -122 -46 -144 0 -144C46 -144 84 -122 84 -76C84 -30 48 -8 0 -8C-48 -8 -84 -30 -84 -76Z', '#d9a271', { w: 3.2, shade: 'M-110 -160H-46C-70 -110 -60 -50 -16 0H-110Z' }) + form('M-34 -48a34 26 0 1 1 68 0a34 26 0 1 1-68 0Z', '#f6e2c6', { w: 2.6 }) + form('M-11 -62Q0 -70 11 -62Q8 -50 0 -48Q-8 -50 -11 -62Z', INK, { w: 2 }) + line('M0 -48v8M-12 -36q12 10 24 0', INK, 3) + dot(-38, -82, 6, INK, 8) + dot(38, -82, 6, INK, 8) + dot(-56, -56, 10, '#e5a08a', 6) + dot(56, -56, 10, '#e5a08a', 6) + form('M0 -4C-14 -22 -46 -16 -42 2C-42 16 -14 12 0 0C14 12 42 16 42 2C46 -16 14 -22 0 -4Z', '#c26f62', { w: 2.8 }) + dot(0, -2, 7, '#e5a08a');
def('toys', 'Toy shop', 'Buildings', 5, 4, 560, () => {
  const c = '#f0c4bb', t = '#7fa3bf', K = ['#c26f62', '#eec27e', '#8dbdb8', '#d98d94', '#7fa3bf', '#a9b98a']; let s = shade(5, .4, .7, 3.8) + walls(5, 4, 330, c, { plinth: t });
  s += winL(.75, 2.95, 64, 196, 4, { open: 1, in: flat(FL(.7, 3, 64, 78, 4), WOOD) + [0, 1, 2, 3].map(i => g(1.05 + i * .54, 4, 78, TOY[i], 1.05)).join('') + flat(FL(.7, 3, 134, 140, 4), WOOD) + [3, 0, 2, 1].map((q, i) => g(1.05 + i * .54, 4, 140, TOY[q], .85)).join('') }) + doorL(3.35, 4, '#c26f62');
  s += winR(.6, 3.4, 64, 196, 5, { open: 1, in: flat(FR(.6, 3.4, 64, 78, 5), WOOD) + [2, 0, 3, 1].map((q, i) => g(5, 3.05 - i * .68, 78, TOY[q], 1.2)).join('') }) + awnR(.4, 3.6, 5, 250, '#eec27e');
  for (let i = 0; i < 6; i++) s += box(0, 4, i * 42, .45, .42, 42, K[i]) + box(4.75, 4, i * 42, .45, .42, 42, K[(i + 3) % 6]);
  s += awnL(.55, 4.7, 4, 240, t);
  s += box(-.05, 4, 254, 5.3, .22, 70, CREAM) + keep([...'Tin Robot'].map((ch, i) => onL(.62 + i * .5, 4.22, 274, text(ch, 42, K[i % 6]))).join(''));
  s += flatRoof(5, 4, 330, g(2.3, 2.3, 330, '<ellipse cx="0" cy="0" rx="86" ry="30" fill="#5d4a6b" opacity=".2"/>' + bear, 1.05), '#eec27e');
  return s + g(5.5, .5, 0, line('M0 0V-150', INK, 5) + form('M0 -190C-26 -190 -26 -146 0 -146C26 -146 26 -190 0 -190Z', '#c26f62', { w: 2.4 }) + form('M-18 -154C-44 -154 -44 -112 -18 -112C8 -112 8 -154 -18 -154Z', '#eec27e', { w: 2.4 })) + g(4.4, 4.7, 0, TOY[0], 1.4);
});

def('theatre', 'Theatre', 'Buildings', 6, 6, 640, () => {
  const c = '#d98d94', t = '#8a4c5c'; let s = shade(6, .4, .9, 5.8) + walls(6, 6, 430, c, { plinth: t, bare: 1, li: bricks('L', 0, 6, 290, 420, 6, c, 8) });
  const pil = (z1, z2) => [0, 1.42, 4.28, 5.7].map(x => box(x, 6, z1, .3, .14, z2 - z1, CREAM)).join('');
  /* foyer */
  for (let i = 0; i < 3; i++) s += doorL(1.86 + i * .8, 6, t, .72, 176);
  const poster = (x, a, m) => face(FL(x, x + .8, 44, 178, 6), '#eec27e') + keep(face(FL(x + .07, x + .73, 54, 168, 6), a, { in: m }));
  s += poster(.46, '#6d86ab', dot(...iso(.86, 6, 128), 17, '#ffe7a8') + `<path d="${cloud(...iso(.86, 6, 70), 26, 16, 8, 8)}" fill="#a9b98a"/>`) + poster(4.74, '#a9c9c5', g(5.14, 6, 82, form('M-15 0V-26L-10 -36L-4 -28H4L10 -36L15 -26V0Z', '#5c5358', { w: 2 }) + dot(-5, -18, 2, CREAM) + dot(6, -18, 2, CREAM)));
  s += pil(0, 430);
  for (const [a, b] of [[.45, 1.3], [1.9, 2.75], [3.25, 4.1], [4.72, 5.6]]) s += winL(a, b, 310, 396, 6, { frame: CREAM, on: a !== 1.9, curtain: t });
  /* marquee */
  const bulbs = []; for (let i = 0; i <= 14; i++) bulbs.push([1.1 + i * 3.8 / 14, 7.25, 208], [1.1 + i * 3.8 / 14, 7.25, 282]);
  s += flat(FT(1, 6, 5, 7.4), SH, .16) + box(1, 6, 200, 4, 1.25, 90, night ? '#fff1c4' : CREAM, { t: '#e0cdb8', r: night ? '#ffe7a8' : dk(CREAM, .12) }) + keep(onL(3, 7.25, 252, text('Now showing', 21, t, { plain: 1 })) + onL(3, 7.25, 220, text('The Midnight Cat', 25, INK, { plain: 1 })) + bulbs.map(p => dot(...iso(...p), 5, INK) + dot(...iso(...p), 3.4, '#ffe7a8')).join('') + [0, 1, 2, 3, 4].map(i => dot(...iso(5, 6.15 + i * .25, 282), 5, INK) + dot(...iso(5, 6.15 + i * .25, 282), 3.4, '#ffe7a8') + dot(...iso(5, 6.15 + i * .25, 208), 5, INK) + dot(...iso(5, 6.15 + i * .25, 208), 3.4, '#ffe7a8')).join(''));
  /* side wall */
  s += [.7, 2.6, 4.5].map(y => box(6, y, 24, .14, .3, 406, CREAM)).join('') + winR(1.2, 2.2, 250, 370, 6, { curtain: t }) + winR(3.2, 4.2, 250, 370, 6, { curtain: t }) + doorR(3.2, 6, t, 1, 176);
  s += flatRoof(6, 6, 430, acUnit(.6, .6, 430) + acUnit(2, .7, 430) + box(3.6, .6, 430, 1.8, 1.6, 90, lt(c, .3), { r: c }));
  s += box(-.06, 5.86, 430, 6.12, .3, 44, CREAM) + box(1.1, 5.86, 474, 3.8, .3, 46, c) + box(1.02, 5.84, 520, 3.96, .34, 12, CREAM) + box(2.1, 5.86, 532, 1.8, .3, 40, CREAM) + keep(onL(3, 6.16, 484, text('Luna', 34)) + onL(3, 6.16, 552, form('M0 -16L5 -5L17 -4L8 4L11 16L0 9L-11 16L-8 4L-17 -4L-5 -5Z', '#ffe7a8', { w: 2.2 })));
  /* blade sign */
  s += box(5.35, 6.15, 296, .3, .95, 230, t, { r: t }) + keep(['L', 'U', 'N', 'A'].map((ch, i) => onR(5.65, 6.62, 470 - i * 52, text(ch, 40))).join(''));
  return s;
});

def('factory', 'Factory', 'Buildings', 7, 5, 780, () => {
  const c = '#e2b795', t = '#5f9b98'; let s = shade(7, .4, .9, 4.8);
  s += cyl(.9, .7, 0, .42, 640, '#c98a72', { r2: .34 }) + cyl(2.3, .7, 0, .42, 560, '#c98a72', { r2: .34 });
  for (const [x, h] of [[.9, 640], [2.3, 560]]) { const p = iso(x, .7, h - 40); s += form(`M${p[0] - 36} ${p[1]}A36 18 0 0 0 ${p[0] + 36} ${p[1]}v-24A36 18 0 0 1 ${p[0] - 36} ${p[1] - 24}Z`, CREAM, { w: 2.4 }) + steam(x, .7, h, 1.3); }
  s += walls(7, 5, 270, c, { plinth: '#9a7060' });
  /* saw-tooth roof with glazing */
  for (let i = 0; i < 3; i++) { const a = i * 7 / 3, b = a + 7 / 3; let rl = ''; for (let k = 1; k < 5; k++) rl += line(L([a, k, 270], [b, k, 374]), dk(t, .25), 1.8);
    s += face(P([a, 0, 270], [a, 5, 270], [b, 5, 374], [b, 0, 374]), lt(t, .3), { in: rl }) + face(FR(.0, 5, 270, 374, b), CREAM) + face(FR(.2, 4.8, 284, 362, b), glass()) + mull([1.35, 2.5, 3.65].map(y => L([b, y, 284], [b, y, 362])).join('')) + face(P([a, 5, 270], [b, 5, 270], [b, 5, 374]), dk(c, .04), { in: bricks('L', a + .8, b, 276, 320, 5, c, 3) }); }
  /* front */
  let sl = ''; for (let z = 20; z < 190; z += 18) sl += line(L([.6, 5, z], [2.7, 5, z]), '#a9a3ab', 2);
  s += face(FL(.5, 2.8, 0, 200, 5), CREAM) + face(FL(.6, 2.7, 0, 190, 5), '#cfc8cc', { in: sl + flat(FL(.6, 2.7, 0, 60, 5), '#5c5358') }) + doorL(3.3, 5, t, .95, 180) + winL(4.7, 6.5, 90, 190, 5) + board(3.1, 5, 212, 3.7, 48, 'Button Works', t, 29);
  s += winR(.5, 1.9, 100, 200, 7) + winR(2.5, 3.9, 100, 200, 7);
  const pipe = L([7.2, 4.4, 0], [7.2, 4.4, 230], [7, 4.4, 240]); s += line(pipe, INK, 17) + line(pipe, t, 11);
  s += box(.5, 5.2, 0, .8, .7, 44, WOOD, { li: line(L([.5, 5.9, 0], [1.3, 5.9, 44]) + L([.5, 5.9, 44], [1.3, 5.9, 0]), dk(WOOD, .4), 2.4) }) + box(1.4, 5.3, 0, .6, .6, 34, '#e0b48f') + box(.65, 5.3, 44, .55, .5, 30, '#e0b48f') + g(7.55, 1.2, 0, barrel('#c26f62')) + g(7.55, 1.9, 0, barrel('#7fa3bf'));
  return s;
});
const barrel = c => '<ellipse cx="3" cy="2" rx="28" ry="12" fill="#5d4a6b" opacity=".2"/>' + form('M-20 -54V-4Q0 10 20 -4V-54Z', c, { w: 2.6, shade: 'M4 -70H30V20H4Z', in: line('M-22 -38Q0 -26 22 -38M-22 -20Q0 -8 22 -20', INK, 2) }) + form('M-20 -54a20 9 0 1 1 40 0a20 9 0 1 1-40 0Z', lt(c, .35), { w: 2.4 });

def('clinic', 'Clinic', 'Buildings', 5, 4, 600, () => {
  const c = '#f6efe6', t = '#8dbdb8', X = (k, col = '#c26f62') => `<g transform="scale(${k})">${form('M-10 -30H10V-10H30V10H10V30H-10V10H-30V-10H-10Z', col, { w: 3 / k })}</g>`; let s = shade(5, .4, .7, 3.8) + walls(5, 4, 480, c, { plinth: t, bare: 1, li: flat(FL(0, 5, 238, 262, 4), t), ri: flat(FR(0, 4, 238, 262, 5), dk(t, .15)) });
  s += winL(.35, 1.45, 80, 180, 4, { curtain: '#dff0ee' }) + doorL(1.85, 4, t, .85, 180) + doorL(2.75, 4, t, .85, 180) + winL(3.9, 4.75, 80, 180, 4, { curtain: '#dff0ee' });
  for (const x of [.35, 1.95, 3.55]) s += winL(x, x + 1.1, 320, 420, 4, { curtain: '#dff0ee', on: x !== 1.95 });
  s += winR(.4, 1.5, 320, 420, 5, { curtain: '#dff0ee' }) + winR(2.4, 3.5, 320, 420, 5, { curtain: '#dff0ee', on: false }) + winR(.4, 1.5, 80, 180, 5, { curtain: '#dff0ee' }) + onR(5, 2.95, 130, form('M-44 -44H44V44H-44Z', CREAM, { w: 2.6 }) + keep(X(1.05)));
  s += box(1.6, 4, 200, 2.25, .9, 16, t) + g(1.4, 4.6, 0, pot('#d98d94', LEAF[0]), 1.8) + g(4.05, 4.6, 0, pot('#d98d94', LEAF[1]), 1.8);
  s += flatRoof(5, 4, 480, acUnit(.6, .5, 480) + acUnit(3.4, .6, 480) + g(2.2, 1.6, 480, pot('#eec27e', LEAF[1]), 1.6), t);
  return s + board(.7, 3.95, 506, 3.6, 66, '', t, 38) + keep(onL(2.85, 4.13, 526, text('Clinic', 38)) + onL(1.3, 4.13, 539, X(.6)));
});

def('flats', 'Balcony apartments', 'Homes', 4, 5, 860, () => {
  const c = '#cdbcd8', t = '#8a6a9a', H = 215; let s = shade(4, .4, .8, 4.8) + walls(4, 5, H * 3 + 40, c, { plinth: t });
  s += doorL(1.45, 5, '#c26f62', 1.1, 184) + winL(.3, 1.1, 84, 180, 5, { box: 1, curtain: CREAM }) + winL(2.95, 3.75, 84, 180, 5, { box: 2, curtain: CREAM }) + awnL(1.3, 2.7, 5, 226, '#c26f62', { n: 4, d: .7, dr: 38 });
  for (let k = 1; k < 3; k++) { const z = 40 + k * H; s += winL(.35, 1.2, z + 60, z + 160, 5, { box: k, curtain: CREAM, on: k === 1 }); s += face(FL(1.82, 3.52, z + 4, z + 170, 5), CREAM) + face(FL(1.9, 3.44, z + 10, z + 162, 5), glass(k === 2), { in: flat(FL(1.9, 2.15, z, z + 170, 5), '#f0c4bb') + flat(FL(3.2, 3.44, z, z + 170, 5), '#f0c4bb') }) + mull(L([2.67, 5, z + 10], [2.67, 5, z + 162]));
    let r = box(1.6, 5, z - 10, 2.15, .85, 14, CREAM) + g(1.85, 5.35, z + 4, pot('#d98d94', LEAF[k]), 1.3) + (k === 1 ? g(3.2, 5.4, z + 4, form('M-34 -58L-8 -45V-8L-34 -21Z', '#8dbdb8', { w: 2.2 }) + form('M-4 -43L22 -30V2L-4 -11Z', '#eec27e', { w: 2.2 })) : g(3.2, 5.4, z + 4, pot('#8dbdb8', LEAF[0]), 1.6)), q = ''; for (let i = 0; i <= 9; i++) q += L([1.6 + i * 2.15 / 9, 5.85, z + 4], [1.6 + i * 2.15 / 9, 5.85, z + 58]); for (let i = 1; i < 4; i++) q += L([3.75, 5.85 - i * .28, z + 4], [3.75, 5.85 - i * .28, z + 58]);
    s += r + line(q, INK, 2.4) + line(L([1.6, 5.85, z + 58], [3.75, 5.85, z + 58], [3.75, 5, z + 58]), INK, 7) + line(L([1.6, 5.85, z + 58], [3.75, 5.85, z + 58], [3.75, 5, z + 58]), t, 3); }
  for (let k = 0; k < 3; k++) for (const y of [.6, 2.9]) { const z = (k ? 40 : 24) + k * H; s += winR(y, y + 1.3, z + 60, z + 160, 4, { box: k !== 1, curtain: CREAM, on: (k + (y > 1)) % 2 === 0 }); }
  s += line(L([4, 2.45, 24], [4, 2.45, H * 3 + 40]), INK, 9) + line(L([4, 2.45, 24], [4, 2.45, H * 3 + 40]), CREAM, 4);
  const z = H * 3 + 40; return s + flatRoof(4, 5, z, [[.6, .6], [1.6, .6], [.6, 1.6], [1.6, 1.6]].map(p => line(L([p[0], p[1], z], [p[0], p[1], z + 40]), INK, 7)).join('') + cyl(1.1, 1.1, z + 40, .72, 84, '#c98d70', { top: '#b98a7c' }) + acUnit(2.6, .6, z) + box(.6, 3.4, z, 2.4, .6, 22, WOOD, { t: '#8a6a58' }) + [0, 1, 2, 3, 4].map(i => g(.85 + i * .47, 3.7, z + 20, tuft(LEAF[i % 3], 12))).join(''));
});

def('cottage', 'Cottage', 'Homes', 4, 4, 540, () => {
  const c = '#f3e6d2', t = '#6d86ab'; let s = face(FT(-.4, -.3, 5, 5.5), '#b7cb97', { w: 2.2, in: flat(FT(2.5, 4, 3.3, 5.6), '#f0dfc4') }) + shade(4, .4, .7, 3.6) + walls(4, 4, 300, c, { plinth: '#a29cb0' });
  s += winL(.4, 1.5, 90, 190, 4, { box: 1, curtain: '#f0c4bb' }) + doorL(2.3, 4, '#c26f62', 1.1, 186) + gablet(2.1, 4, 236) + winR(.5, 1.6, 90, 190, 4, { box: 1, curtain: '#f0c4bb' }) + winR(2.4, 3.5, 90, 190, 4, { box: 1, curtain: '#f0c4bb' });
  s += gable(4, 4, 300, 165, t, c) + (() => { const p = iso(4, 2, 352); return `<g transform="matrix(1 -.5 0 1 ${p[0]} ${p[1]})">${form('M-25 0a25 25 0 1 1 50 0a25 25 0 1 1-50 0Z', CREAM, { w: 2.6 })}${form('M-17 0a17 17 0 1 1 34 0a17 17 0 1 1-34 0Z', glass(), { w: 2.2 })}${line('M-17 0H17M0 -17V17', INK, 3)}</g>`; })();
  s += box(.7, 2.5, 380, .6, .55, 120, '#c98a72') + box(.62, 2.42, 500, .76, .71, 12, CREAM) + steam(1, 2.8, 510, .7);
  s += [0, 1, 2, 3].map(i => g(.25 + i * .45, 4.4, 0, i % 2 ? flower(['#e5a08a', '#eec27e'][i >> 1], 34) : tuft(LEAF[i % 3], 17))).join('');
  let f = ''; for (let i = 0; i < 9; i++) { const x = -.2 + i * .52; if (i === 5 || i === 6) continue; const p = iso(x, 5.3); f += form(`M${p[0] - 5} ${p[1] - 3}V${p[1] - 46}L${p[0]} ${p[1] - 54}L${p[0] + 5} ${p[1] - 44}V${p[1] + 3}Z`, '#fffaf2', { w: 2.2 }); }
  const rl = (a, b) => [18, 38].map(z => line(L([a, 5.3, z], [b, 5.3, z]), INK, 6) + line(L([a, 5.3, z], [b, 5.3, z]), '#fffaf2', 2.6)).join('');
  return s + rl(-.2, 1.88) + rl(3.44, 3.96) + f + g(4.6, 4.9, 0, line('M0 0V-52', INK, 7) + line('M0 0V-52', DARK, 3) + form('M-16 -52V-70Q-14 -82 2 -80Q18 -76 18 -62V-46Z', '#c26f62', { w: 2.4 }) + line('M18 -66v-14', '#eec27e', 4));
});
const gablet = (x, y, z) => face(P([x, y, z - 22], [x + 1.5, y, z - 22], [x + 1.5, y + .7, z - 44], [x, y + .7, z - 44]), '#6d86ab') + face(P([x + 1.5, y, z - 22], [x + 1.5, y + .7, z - 44], [x + 1.5, y, z - 44]), dk('#6d86ab', .3)) + face(FL(x, x + 1.5, z - 53, z - 44, y + .7), dk('#6d86ab', .2));
for (const k of ['florist', 'books']) def(k, k === 'florist' ? 'Florist corner' : 'Bookshop corner', 'Buildings', 6, 5, 780, () => { const q = B.SHOPS[k]; return shade(6, .5, .8, 4.8) + B.core({ shop: k, sign: q.sign, wall: q.wall, trim: q.trim, night }); });

/* ================= nature ================= */
const trunk = (h, w = 11) => form(`M${-w} 2C${-w * .6} ${-h * .4} ${-w * .8} ${-h * .8} ${-w * 1.1} ${-h}H${w * 1.2}C${w * .7} ${-h * .7} ${w * .7} ${-h * .4} ${w * 1.1} 2Q0 8 ${-w} 2Z`, '#a9795c', { w: 2.8, shade: `M-30 ${-h - 10}H-2V10H-30Z` });
const crown = (cx, cy, rx, ry, k, b, c, sh = 1) => form(cloud(cx, cy, rx, ry, k, b), c, { w: 2.8, shade: sh ? `M${cx - rx - 40} ${cy - ry - 40}H${cx - rx * .35}C${cx - rx * .7} ${cy - ry * .2} ${cx - rx * .3} ${cy + ry * .6} ${cx + rx * .3} ${cy + ry + 4}V${cy + ry + 40}H${cx - rx - 40}Z` : '' });
const leafy = (cs, det) => trunk(118) + crown(-34, -140, 42, 34, 11, 13, cs[1]) + crown(38, -134, 38, 32, 11, 12, cs[2], 0) + crown(2, -180, 54, 44, 13, 14, cs[0]) + line('M-12 -198q12 -9 24 1M20 -172q11 -8 20 1M-52 -142q10 -8 18 1M32 -130q10 -7 17 1M-18 -160q10 -7 18 1', det, 2.4);
const T = {
  oak: leafy(LEAF, '#5f7d5c'),
  blossom: leafy(['#f3c3c2', '#e8a9ae', '#d98d94'], '#b8687a') + [[-40, -160], [14, -204], [46, -146], [-4, -150], [30, -186]].map(p => dot(p[0], p[1], 4.5, '#fff3ee')).join(''),
  maple: leafy(['#eeb56e', '#dc9358', '#c9744f'], '#9c5238'),
  poplar: trunk(80, 8) + form('M0 -290C34 -250 44 -170 38 -110C34 -72 16 -58 0 -58C-16 -58 -34 -72 -38 -110C-44 -170 -34 -250 0 -290Z', LEAF[2], { w: 2.8, shade: 'M-60 -300H-8C-26 -210 -20 -120 6 -50H-60Z', in: line('M4 -250q10 10 14 22M-6 -200q12 6 18 20M8 -150q8 8 10 20M-14 -130q10 6 14 16', '#5f7d5c', 2.4) }),
  pine: trunk(46, 9) + [[0, 62], [44, 52], [86, 40]].map(([u, w], i) => form(`M0 ${-150 - u}C${w * .4} ${-104 - u} ${w * .7} ${-70 - u} ${w} ${-42 - u}Q${w * .6} ${-26 - u} ${w * .34} ${-38 - u}Q0 ${-20 - u} ${-w * .34} ${-38 - u}Q${-w * .6} ${-26 - u} ${-w} ${-42 - u}C${-w * .7} ${-70 - u} ${-w * .4} ${-104 - u} 0 ${-150 - u}Z`, ['#6f9484', '#7da28f', '#8cb19c'][i], { w: 2.8, shade: `M-80 ${-170 - u}H-6L-24 ${-10 - u}H-80Z` })).join(''),
  bush: form(cloud(-20, -22, 28, 20, 9, 10), LEAF[1], { w: 2.6 }) + crown(16, -26, 34, 25, 10, 11, LEAF[0]) + [[2, -34], [28, -26], [14, -14], [-26, -26]].map((p, i) => dot(p[0], p[1], 4, i % 2 ? '#e5a08a' : '#fbf0df')).join('')
};
const NAMES = { oak: 'Leafy tree', blossom: 'Blossom tree', maple: 'Autumn tree', poplar: 'Poplar', pine: 'Pine', bush: 'Flower bush' };
for (const k in T) def(k, NAMES[k], 'Nature', 1, 1, k === 'bush' ? 70 : 300, () => blob(.5, .5, k === 'bush' ? 46 : 40) + g(.5, .5, 0, T[k]), { pad: 1 });
const bed = (x, y, w, d) => { let s = box(x, y, 0, w, d, 16, WOOD, { t: '#8a6a58' }); const n = Math.round(w / .3), m = Math.max(1, Math.round(d / .35)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) s += g(x + .18 + i * (w - .3) / Math.max(1, n - 1), y + .2 + j * (d - .3) / Math.max(1, m - 1), 14, (i + j) % 2 ? flower(['#e5a08a', '#eec27e', '#d98d94', CREAM][(i + j * 2) % 4], 24) : tuft(LEAF[(i + j) % 3], 10)); return s; };
def('flowerbed', 'Flower bed', 'Nature', 2, 1, 60, () => bed(.1, .1, 1.8, .8), { pad: 1 });
const hedge = (x, y, w, d, h = 40) => box(x, y, 0, w, d, h, LEAF[1], { t: LEAF[0], r: LEAF[2] }) + g(x + w * .3, y + d, h * .5, line('M-12 -4q8 -8 16 0M14 10q8 -8 16 0', '#5f7d5c', 2.2));
function fountain(x, y) {
  return cyl(x, y, 0, 1, 30, '#d8cfd2', { top: '#d8cfd2' }) + (() => { const p = iso(x, y, 30); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="84" ry="42" fill="#a5d3da" stroke="${INK}" stroke-width="2.400"/>` + line(`M${p[0] - 50} ${p[1] + 12}q12 8 26 2M${p[0] + 28} ${p[1] + 14}q12 2 24 -8`, '#ffffff', 3); })() + cyl(x, y, 26, .14, 60, '#cbbfc4') + cyl(x, y, 84, .42, 12, '#d8cfd2', { top: '#a5d3da' }) + g(x, y, 96, line('M0 0C-4 -40 -40 -44 -46 14M0 0C4 -40 40 -44 46 14M0 0C-2 -34 -18 -34 -20 26M0 0C2 -34 18 -34 20 26', '#e6f6f8', 6) + line('M0 2V-40', '#ffffff', 6));
}
def('fountain', 'Fountain', 'Nature', 2, 2, 150, () => blob(1, 1, 106) + fountain(1, 1), { pad: 1 });
const benchAt = (x, y, c = WOOD) => shade(x, y, 1.7, .5) + box(x + .15, y + .05, 0, .12, .4, 26, STEEL) + box(x + 1.4, y + .05, 0, .12, .4, 26, STEEL) + box(x, y, 40, 1.7, .08, 30, c) + box(x, y, 26, 1.7, .48, 8, c);
function park() {
  let s = box(0, 0, -14, 8, 7, 14, '#b9a58e', { t: '#b7cb97' }), gr = '';
  for (let i = 0; i < 26; i++) { const x = .4 + (i * 2.63) % 7.2, y = .4 + (i * 1.71) % 6.2; gr += g(x, y, 0, line('M-6 0l-2 -8M0 0v-10M6 0l2 -8', '#8fae7c', 2.4)); }
  s += gr;
  /* paths */
  const sand = '#f0dfc4'; s += `<g>${flat(FT(3.4, 0, 4.5, 7), sand)}${flat(FT(0, 3, 8, 4.1), sand)}${(() => { const p = iso(3.95, 3.55); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="150" ry="75" fill="${sand}"/>`; })()}</g>`;
  /* pond */
  { const p = iso(1.6, 5.5); s += form(`M${p[0] - 120} ${p[1] - 8}C${p[0] - 116} ${p[1] - 56} ${p[0] + 10} ${p[1] - 66} ${p[0] + 80} ${p[1] - 40}C${p[0] + 142} ${p[1] - 16} ${p[0] + 100} ${p[1] + 44} ${p[0] + 20} ${p[1] + 50}C${p[0] - 60} ${p[1] + 54} ${p[0] - 124} ${p[1] + 32} ${p[0] - 120} ${p[1] - 8}Z`, '#a5d3da', { w: 2.8, in: line(`M${p[0] - 70} ${p[1] - 14}q20 10 44 0M${p[0] + 20} ${p[1] + 22}q20 8 40 -4`, '#ffffff', 4) }) + [[-50, 22, 1], [50, -14, 0], [22, -26, 0]].map(q => form(`M${p[0] + q[0]} ${p[1] + q[1]}l16 -7a17 9 0 1 1 -5 -5Z`, LEAF[1], { w: 2 }) + (q[2] ? `<g transform="translate(${p[0] + q[0] - 4} ${p[1] + q[1] - 2})">${form(cloud(0, -5, 7, 5, 6, 4), '#f3c3c2', { w: 1.8 })}</g>` : '')).join('') + `<g transform="translate(${p[0] - 8} ${p[1] + 6})">${form('M-24 -6C-20 -20 0 -14 6 -12C4 -26 8 -36 18 -34C28 -32 28 -22 22 -16C26 -2 12 6 -6 4C-18 4 -24 0 -24 -6Z', '#fffaf2', { w: 2.4 })}${form('M26 -28l12 4l-12 4Z', '#eeb56e', { w: 1.8 })}${dot(19, -26, 2, INK)}</g>`; }
  s += g(.9, 1, 0, T.blossom) + g(2.5, .8, 0, T.oak) + bed(5, 2.35, 2.2, .5) + g(7.5, .6, 0, T.maple) + swings(5.1, .7) + fountain(3.95, 3.55) + benchAt(5.6, 2.98) + g(.6, 2.5, 0, T.bush) + bed(.4, 4.2, 2, .4);
  s += picnic(5.6, 5) + slide(6, 4.3) + g(7.5, 6.3, 0, T.bush) + g(4.9, 6.6, 0, T.bush) + lamp(3.2, 4.6) + g(.5, 6.6, 0, T.bush);
  return s + person(C.PRESETS[2], 4.7, 4.95, 0, { dir: 'NW' });
}
const swings = (x, y) => { const F = L([x, y, 0], [x + .1, y + .3, 130], [x + .2, y + .6, 0]), K = L([x + 1.6, y, 0], [x + 1.7, y + .3, 130], [x + 1.8, y + .6, 0]), top = L([x + .1, y + .3, 130], [x + 1.7, y + .3, 130]), r = [.55, 1.2].map(q => [q, L([x + q, y + .3, 130], [x + q, y + .3, 34]) + L([x + q + .3, y + .3, 130], [x + q + .3, y + .3, 34])]); return shade(x, y, 1.8, .6) + line(F + K + top, INK, 9) + line(F + K + top, '#c26f62', 4.4) + r.map(q => line(q[1], INK, 2.2) + box(x + q[0] - .03, y + .2, 28, .36, .2, 6, '#eec27e')).join(''); };
const slide = (x, y) => shade(x, y, 1.9, .6) + line(L([x + .1, y + .1, 0], [x + .1, y + .1, 100]) + L([x + .1, y + .5, 0], [x + .1, y + .5, 100]) + [20, 42, 64, 86].map(z => L([x + .1, y + .1, z], [x + .1, y + .5, z])).join(''), INK, 5) + extrude([[x + .1, 88], [x + .45, 88], [x + 1.6, 16], [x + 1.95, 12], [x + 1.95, 4], [x + 1.6, 6], [x + .45, 74], [x + .1, 78]].slice(0, 5), y + .06, y + .54, '#8dbdb8') + line(L([x + .1, y + .5, 116], [x + .45, y + .54, 108], [x + 1.6, y + .54, 34]), INK, 6) + line(L([x + .1, y + .5, 116], [x + .45, y + .54, 108], [x + 1.6, y + .54, 34]), '#eec27e', 2.8);
const picnic = (x, y) => { let k = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) k += flat(FT(x + i * .25, y + j * .25, x + i * .25 + .25, y + j * .25 + .25), '#d98d94'); return face(FT(x, y, x + 1.5, y + 1), CREAM, { in: k, w: 2.4 }) + box(x + .2, y + .2, 0, .5, .35, 24, WOOD) + g(x + 1.1, y + .6, 0, GOODS.bakery(0), .9); };
def('park', 'Park', 'Nature', 8, 7, 300, park);

/* ================= streets ================= */
function lamp(x, y) { return blob(x, y, 22) + g(x, y, 0, line('M0 0V-236', INK, 10) + line('M0 0V-236', '#6f7f86', 5) + form('M-13 2L-9 -20H9L13 2Q0 9 -13 2Z', '#6f7f86', { w: 2.6 }) + (night ? keep('<circle cx="0" cy="-246" r="52" fill="#ffe7a0" opacity=".28"/>') : '') + form('M-14 -262H14L10 -232H-10Z', night ? '#ffe7a0' : '#f6ead6', { w: 2.6 }) + form('M-20 -262Q0 -284 20 -262Z', '#6f7f86', { w: 2.6 })); }
def('lamp', 'Street lamp', 'Streets', 1, 1, 290, () => lamp(.5, .5), { pad: 1 });
def('bench', 'Bench', 'Streets', 2, 1, 80, () => benchAt(.15, .2), { pad: 1 });
const bin = (x, y) => blob(x, y, 24) + g(x, y, 0, form('M-17 -48V-4Q0 8 17 -4V-48Z', '#7f9b7c', { w: 2.6, shade: 'M4 -60H30V20H4Z' }) + form('M-21 -48Q0 -66 21 -48Q0 -36 -21 -48Z', '#6f8f6e', { w: 2.4 }) + line('M-6 -28h12M-6 -20h12', CREAM, 3));
const post = (x, y) => blob(x, y, 22) + g(x, y, 0, form('M-17 0V-62C-17 -84 17 -84 17 -62V0Q0 9 -17 0Z', '#c26f62', { w: 2.8, shade: 'M-30 -90H-6V10H-30Z' }) + line('M-8 -58H10', INK, 4) + form('M-7 -44H9V-32H-7Z', CREAM, { w: 1.8 }));
const hydrant = (x, y) => blob(x, y, 18) + g(x, y, 0, form('M-10 0V-34Q-10 -48 0 -50Q10 -48 10 -34V0Q0 5 -10 0Z', '#eec27e', { w: 2.4, shade: 'M-20 -60H-3V10H-20Z' }) + form('M-16 -34H16V-24H-16Z', '#dfa65c', { w: 2.2 }) + line('M-13 0Q0 8 13 0', INK, 4));
const signal = (x, y) => blob(x, y, 18) + g(x, y, 0, line('M0 0V-200', INK, 9) + line('M0 0V-200', '#6f7f86', 4.4) + form('M-15 -268H15V-196H-15Z', '#5c5358', { w: 2.6 }) + keep([[-254, 'r', '#d9695c'], [-232, 'y', '#6e6450'], [-210, 'g', '#5a6b60']].map(q => dot(0, q[0], 8, q[2]).replace('<ellipse', `<ellipse data-lamp="${q[1]}"`)).join('')) + form('M-12 -150H12V-116H-12Z', '#5c5358', { w: 2.4 }) + keep(dot(0, -140, 5.5, '#7a4a48') + dot(0, -126, 5.5, '#8fd49b')));
const stopSign = (x, y) => blob(x, y, 16) + g(x, y, 0, line('M0 0V-150', INK, 7) + line('M0 0V-150', STEEL, 3) + form('M-26 -176a26 26 0 1 1 52 0a26 26 0 1 1-52 0Z', '#6d86ab', { w: 2.6 }) + line('M-10 -168l10 -14l10 14M0 -180v20', CREAM, 5));
const bike = (x, y) => blob(x, y, 46) + g(x, y, 0, line('M-50 -18a18 18 0 1 1 36 0a18 18 0 1 1-36 0M14 -2a18 18 0 1 1 36 0a18 18 0 1 1-36 0', INK, 5) + line('M-32 -18L-12 -50L22 -40L4 -8L-32 -18M4 -8L-12 -50M32 -2L20 -58L30 -62', INK, 7.5) + line('M-32 -18L-12 -50L22 -40L4 -8L-32 -18M4 -8L-12 -50M32 -2L20 -58', '#8dbdb8', 3.6) + line('M-22 -56h18', INK, 8) + form('M24 -70L48 -62L44 -42L24 -48Z', WOOD, { w: 2.4 }));
function busStop() {
  const f = '#7fa3bf'; let s = shade(0, 0, 3.2, 1.3) + box(.05, .05, 0, .1, .1, 190, f) + box(3.05, .05, 0, .1, .1, 190, f) + flat(FL(.1, 3.1, 30, 180, .1), '#cfe6ea', .75) + line(L([.1, .1, 30], [3.1, .1, 30], [3.1, .1, 180], [.1, .1, 180]) + L([1.1, .1, 30], [1.1, .1, 180]) + L([2.1, .1, 30], [2.1, .1, 180]), INK, 2.4);
  s += keep(face(FL(2.2, 3, 50, 160, .12), CREAM, { in: `<path d="${cloud(...iso(2.6, .12, 80), 26, 18, 8, 9)}" fill="#a9b98a"/>` + dot(...iso(2.7, .12, 132), 10, '#e5a08a') })) + box(.3, .25, 26, 1.6, .4, 8, WOOD) + box(.45, .35, 0, .1, .2, 26, STEEL) + box(1.65, .35, 0, .1, .2, 26, STEEL);
  return s + box(.05, 1.15, 0, .1, .1, 190, f) + box(3.05, 1.15, 0, .1, .1, 190, f) + box(-.1, -.1, 190, 3.4, 1.5, 14, f) + onL(1.6, 1.4, 193, '') + stopSign(3.6, 1.1);
}
def('busstop', 'Bus stop', 'Streets', 4, 2, 220, busStop, { pad: 1 });
def('signal', 'Traffic light', 'Streets', 1, 1, 290, () => signal(.5, .5), { pad: 1 });
def('small', 'Post box, bin, hydrant, bicycle', 'Streets', 4, 1, 110, () => post(.3, .5) + bin(1.1, .5) + hydrant(1.8, .5) + bike(3, .5), { pad: 1 });
/* vehicles point along x; back = true shows the rear end */
function car(c = '#c26f62', back, taxi) {
  const y = 1.3, G2 = night ? '#7f8fb4' : '#b7dbe0', pts = back
    ? [[0, 14], [0, 44], [.12, 56], [.8, 62], [1.15, 104], [2.3, 106], [2.62, 66, G2], [2.86, 60], [2.92, 14]]
    : [[0, 14], [0, 54], [.12, 62], [.42, 66], [.7, 106], [1.75, 104], [2.15, 64, G2], [2.78, 54], [2.92, 44], [2.92, 14]];
  const w1 = back ? [[.98, 64], [1.25, 97], [1.66, 98], [1.66, 64]] : [[.55, 66], [.8, 98], [1.22, 98], [1.22, 66]], w2 = back ? [[1.76, 64], [1.76, 98], [2.22, 98], [2.42, 66]] : [[1.32, 66], [1.32, 98], [1.7, 97], [1.98, 65]], q = a => P(...a.map(p => [p[0], y, p[1]]));
  const li = back ? ['#a5524d', '#a5524d'] : ['#fff1c4', '#fff1c4'];
  return flat(FT(-.05, .1, 3.05, 1.5), SH, .24) + extrude(pts, 0, y, c, { in: flat(FL(0, 3, 10, 26, y), dk(c, .25)) + line(L([0, y, 46], [2.9, y, 42]), dk(c, .3), 1.8) + line(L([back ? 1.71 : 1.27, y, 26], [back ? 1.71 : 1.27, y, 64]), dk(c, .4), 1.8) }) + face(q(w1), G2, { w: 2.2 }) + face(q(w2), G2, { w: 2.2 }) + wheel(.62, y) + wheel(2.3, y) +
    keep([.22, 1.08].map((yy, i) => dot(...iso(2.92, yy, 38), 7, INK, 8) + dot(...iso(2.92, yy, 38), 5, li[i], 6)).join('')) + box(2.9, .1, 12, .06, 1.1, 9, '#d8d2d6') + onR(2.96, .65, 22, form('M-13 -7H13V5H-13Z', CREAM, { w: 1.8 })) + (taxi ? box(1.05, .45, 105, .5, .4, 18, '#eec27e') + keep(onL(1.3, .85, 108, text('TAXI', 11, INK, { plain: 1 }))) : '');
}
function van(c = '#7fa3bf', back, plain) {
  const y = 1.45, G2 = night ? '#7f8fb4' : '#b7dbe0', pts = back ? [[0, 14], [0, 62], [.5, 70], [.8, 116], [1, 124], [3.4, 124], [3.4, 14]] : [[0, 14], [0, 124], [2.45, 124], [2.65, 116], [3.1, 72, G2], [3.4, 62], [3.4, 14]], q = a => P(...a.map(p => [p[0], y, p[1]]));
  let s = flat(FT(-.05, .1, 3.5, 1.65), SH, .24) + extrude(pts, 0, y, c, { side: c, in: flat(FL(0, 3.5, 10, 28, y), dk(c, .25)) + (plain ? '' : flat(FL(back ? 1.1 : 0, back ? 3.4 : 2.2, 40, 112, y), lt(c, .55))) }) + face(q(back ? [[.62, 74], [.85, 110], [1.05, 114], [1.05, 74]] : [[2.3, 74], [2.3, 114], [2.55, 110], [2.86, 74]]), G2, { w: 2.2 }) + (plain ? '' : `<g>${onL(back ? 2.2 : 1.1, y, 62, `<g transform="scale(1.1)">${TOY[2]}</g>`)}</g>`) + wheel(.7, y, 18) + wheel(2.7, y, 18);
  return s + (back ? line(L([3.4, .72, 24], [3.4, .72, 114]), INK, 2.2) + keep([.12, 1.32].map(v => dot(...iso(3.4, v, 44), 6, '#a5524d', 9)).join('')) : keep([.24, 1.2].map(v => dot(...iso(3.4, v, 44), 7, INK, 8) + dot(...iso(3.4, v, 44), 5, '#fff1c4', 6)).join(''))) + box(3.38, .08, 12, .07, 1.3, 10, '#d8d2d6');
}
function bus(c = '#eec27e', back) {
  const y = 1.6, W = 5.2, G2 = night ? GLOW : '#b7dbe0'; let s = flat(FT(-.05, .1, W + .1, 1.85), SH, .24) + extrude([[0, 16], [0, 158], [.12, 168], [W - .14, 168], [W, 156], [W, 16]], 0, y, c, { in: flat(FL(0, W, 14, 34, y), dk(c, .3)) + flat(FL(0, W, 60, 70, y), '#c26f62') });
  for (let i = 0; i < 5; i++) s += face(FL(.25 + i * .86, .99 + i * .86, 84, 142, y), G2, { w: 2.2 }); s += face(FL(4.52, 5.02, 24, 142, y), G2, { w: 2.2 }) + mull(L([4.77, y, 24], [4.77, y, 142]));
  s += face(FR(.15, 1.45, 78, 142, W), back ? G2 : G2, { w: 2.4 }) + box(1.4, .3, 168, 1.3, .9, 14, CREAM) + wheel(1, y, 20) + wheel(3.9, y, 20) + keep([.25, 1.35].map(v => dot(...iso(W, v, 42), 7, INK, 8) + dot(...iso(W, v, 42), 5, back ? '#a5524d' : '#fff1c4', 6)).join(''));
  return s + (back ? '' : face(FR(.35, 1.25, 146, 162, W), INK, { w: 1.6 }) + keep(onR(W, .8, 149, text('7 Park', 12, '#ffe7a8', { plain: 1 })))) + box(W - .02, .1, 14, .07, 1.4, 11, '#d8d2d6');
}
def('car', 'Car', 'Vehicles', 3, 1.4, 120, () => car(), { pad: 1 });
def('taxi', 'Taxi', 'Vehicles', 3, 1.4, 130, () => car('#eec27e', false, true), { pad: 1 });
def('mini', 'Green car, from behind', 'Vehicles', 3, 1.4, 120, () => car('#a9b98a', true), { pad: 1 });
def('van', 'Toy van', 'Vehicles', 3.5, 1.5, 140, () => van(), { pad: 1 });
def('bus', 'Bus', 'Vehicles', 5.2, 1.6, 190, () => bus(), { pad: 1 });

/* roads: ground art only. Lane art uses flat fills so tiles join without seams. */
const ROAD = '#aea9bd', PAVE = '#e0d6d0', MARK = '#f7f1ea';
const pave = (x1, y1, x2, y2) => { let t = ''; for (let x = Math.ceil(x1); x < x2; x++) t += line(L([x, y1, 0], [x, y2, 0]), '#cfc4be', 1.8); for (let y = Math.ceil(y1); y < y2; y++) t += line(L([x1, y, 0], [x2, y, 0]), '#cfc4be', 1.8); return flat(FT(x1, y1, x2, y2), PAVE) + t; };
const dash = (x1, y1, x2, y2) => { const n = Math.round((Math.abs(x2 - x1) + Math.abs(y2 - y1)) / 1.6); let s = ''; for (let i = 0; i < n; i++) { const f = (i + .25) / n, e = (i + .75) / n, a = x1 + (x2 - x1) * f, b = x1 + (x2 - x1) * e, c = y1 + (y2 - y1) * f, d = y1 + (y2 - y1) * e, h = .06; s += flat(x1 === x2 ? FT(a - h, c, b + h, d) : FT(a, c - h, b, d + h), MARK); } return s; };
const zebra = (x, y, along, len) => { let s = ''; for (let i = 0; i < len / .62; i++) { const o = .16 + i * .62; if (o + .3 > len) break; s += flat(along === 'x' ? FT(x, y + o, x + 1.2, y + o + .34) : FT(x + o, y, x + o + .34, y + 1.2), MARK); } return s; };
const kerb = d => line(d, INK, 2.6) ;
const Z = 6.4, a0 = 1.2, a1 = 5.2, base = s => box(0, 0, -14, Z, Z, 14, '#cdbfb8', { t: ROAD, ti: s });
const ROADS = {
  straight: ['Straight road', () => base(pave(0, 0, Z, a0) + pave(0, a1, Z, Z) + dash(0, 3.2, Z, 3.2)) + kerb(L([0, a0, 0], [Z, a0, 0]) + L([0, a1, 0], [Z, a1, 0]))],
  crossing: ['Zebra crossing', () => base(pave(0, 0, Z, a0) + pave(0, a1, Z, Z) + dash(0, 3.2, 2.2, 3.2) + dash(4.2, 3.2, Z, 3.2) + zebra(2.6, a0, 'x', 4)) + kerb(L([0, a0, 0], [Z, a0, 0]) + L([0, a1, 0], [Z, a1, 0]))],
  corner: ['Corner', () => base(pave(0, 0, Z, a0) + pave(0, 0, a0, Z) + pave(a1, a1, Z, Z) + dash(3.2, 3.2, Z, 3.2) + dash(3.2, 3.2, 3.2, Z)) + kerb(L([Z, a0, 0], [a0, a0, 0], [a0, Z, 0]) + L([Z, a1, 0], [a1, a1, 0], [a1, Z, 0]))],
  tee: ['T-junction', () => base(pave(0, 0, Z, a0) + pave(0, a1, a0, Z) + pave(a1, a1, Z, Z) + dash(0, 3.2, Z, 3.2) + dash(3.2, a1, 3.2, Z)) + kerb(L([0, a0, 0], [Z, a0, 0]) + L([0, a1, 0], [a0, a1, 0], [a0, Z, 0]) + L([Z, a1, 0], [a1, a1, 0], [a1, Z, 0]))],
  cross: ['Crossroads', () => base(pave(0, 0, a0, a0) + pave(a1, 0, Z, a0) + pave(0, a1, a0, Z) + pave(a1, a1, Z, Z) + zebra(0, a0, 'x', 4) + zebra(a1, a0, 'x', 4) + zebra(a0, 0, 'y', 4) + zebra(a0, a1, 'y', 4)) + kerb(L([0, a0, 0], [a0, a0, 0], [a0, 0, 0]) + L([Z, a0, 0], [a1, a0, 0], [a1, 0, 0]) + L([0, a1, 0], [a0, a1, 0], [a0, Z, 0]) + L([Z, a1, 0], [a1, a1, 0], [a1, Z, 0]))]
};
for (const k in ROADS) def('road-' + k, ROADS[k][0], 'Roads', Z, Z, 20, ROADS[k][1]);

/* ================= output ================= */
const GLOWS = new Set([GLOW, '#ffe7a8', '#ffe7a0', '#fff1c4']);
const TINT = { 1: [.5, .5, .74, 6, 6, 16], 2: [1, .965, .89, 0, 0, 0], 3: [.7, .68, .8, 8, 6, 12] };
const mul = h => { if (h.length === 4) h = '#' + [...h.slice(1)].map(c => c + c).join(''); if (GLOWS.has(h)) return h; const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), m = TINT[night]; return '#' + v.map((x, i) => Math.round(x * m[i] + m[i + 3]).toString(16).padStart(2, '0')).join(''); };
const tint = s => { if (night) s = s.split('\u0001').map((q, i) => { if (!i) return q.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/g, mul); const depth = q.lastIndexOf('\u0002'); return depth < 0 ? q : q.slice(0, depth) + q.slice(depth).replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/g, mul); }).join(''); return s.replace(/[\u0001\u0002]/g, ''); };
/* n: 0 day, 1 evening outdoors, 2 a room with its lights on, 3 a garden with its lamps on */
const run = (f, n) => { night = +n || 0; try { return tint(f()); } finally { night = false; } };
const asset = (id, o = {}) => run(A[id].draw, o.night);
const bounds = id => { const a = A[id], m = a.pad ? 40 : 90; return [600 - a.d * 70 - m, 330 - a.h - m, (a.w + a.d) * 70 + 2 * m, (a.w + a.d) * 35 + a.h + 2 * m]; };
const svg = (id, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bounds(id).join(' ')}"${o.size ? ` width="${o.size[0]}" height="${o.size[1]}"` : ''}>${asset(id, o)}</svg>`;
/* move drawn art by tiles */
const place = (x, y, s) => `<g transform="translate(${Math.round((x - y) * 70 * 10) / 10} ${Math.round((x + y) * 35 * 10) / 10})">${s}</g>`;
const kit = { def, isNight: () => night, glass, keep, FL, FR, FT, flat, shade, g, onL, onR, text, cyl, extrude, wheel, bricks, walls, flatRoof, gable, mull, winL, winR, doorL, doorR, awnL, awnR, board, acUnit, steam, crate, umbrella, trunk, crown, bed, fountain, lamp, bin, swings, slide, picnic, car, van, stool, pot, tuft, flower, blob, person, GOODS, TOY, CREAM, WOOD, DARK, STEEL, LEAF, GLOW, SKY, SH, ROAD, PAVE };
const api = { kit, A, asset, svg, bounds, place, run, tint, T, art: { car, van, bus, lamp, bin, post, hydrant, signal, bike, benchAt, busStop, hedge, bed, pave, dash, zebra, kerb, flat, face, line, dk, FL, FR, FT, ROAD, blob, g, box, L, person, INK } };
if (node) module.exports = api; else root.Town = api;
})(typeof window !== 'undefined' ? window : globalThis);
