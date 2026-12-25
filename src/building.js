/* BlockZero corner shop: ground-floor shop with an open cutaway side, apartment above, pavement around.
   Same space as room.js: iso(x, y, z), x down-right, y down-left, z up. Footprint is 6 x 5. */
(function (root) {
const node = typeof module !== 'undefined', C = node ? require('./chibi.js') : root.Chibi, R = node ? require('./room.js') : root.Room;
const { form, line, dot, cloud, mix, dk, lt, INK } = C.lib, { iso, box, P, L, face, plant } = R;
const G = 330, U = 390, T = 630, W = 6, D = 5, CREAM = '#fbf0df', WOOD = '#c98d70', DARK = '#96694a', LEAF = ['#a9c08a', '#8fae7c', '#7f9b7c'];
const WALLS = ['#f0c4bb', '#f3dcae', '#c3d1ab', '#abcfcb', '#b5c6dc', '#cdbcd8', '#f3e6d2'], TRIMS = ['#c26f62', '#d98d94', '#dfa65c', '#7f9b7c', '#5f9b98', '#6d86ab', '#8a6a58'];
const SHOPS = {
  cafe: { label: 'Café', sign: 'Moon Bean', who: 0, wall: WALLS[0], trim: TRIMS[3], floor: '#ecccaa', inner: '#f3dcc0' },
  bakery: { label: 'Bakery', sign: 'Little Crumb', who: 4, wall: WALLS[1], trim: TRIMS[0], floor: '#e6c09b', inner: '#f6e6d2' },
  florist: { label: 'Florist', sign: 'Petal Post', who: 5, wall: WALLS[3], trim: TRIMS[1], floor: '#e4dccb', inner: '#dfe5cd' },
  books: { label: 'Bookshop', sign: 'Page Nook', who: 3, wall: WALLS[4], trim: TRIMS[6], floor: '#d9ae88', inner: '#e8d3c4' }
};
const DEFAULT = { shop: 'cafe', sign: SHOPS.cafe.sign, wall: SHOPS.cafe.wall, trim: SHOPS.cafe.trim, inside: false, night: false };
/* rectangles on the two visible wall directions */
const FL = (x1, x2, z1, z2, y = D) => P([x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]);
const FR = (y1, y2, z1, z2, x = W) => P([x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]);
const flat = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const shadow = (x, y, w, d) => flat(P([x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]), '#5d4a6b', .2);
const blob = (x, y, r = 30, z = 0) => { const p = iso(x, y, z); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${r}" ry="${r / 2}" fill="#5d4a6b" opacity=".2"/>`; };
const g = (x, y, z, s, k = 1) => { const p = iso(x, y, z); return `<g transform="translate(${p[0]} ${p[1]}) scale(${k})">${s}</g>`; };
const person = (cfg, x, y, z, o) => { const p = iso(x, y, z), k = .78; return `<g transform="translate(${p[0] - 100 * k} ${p[1] - 252 * k}) scale(${k})">${C.render(cfg, o)}</g>`; };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---- small goods, drawn upright with the base at 0,0 ---- */
const tuft = (c, r = 11) => form(cloud(0, -r, r, r * .85, 7, r * .5), c, { w: 2.2 });
const pot = (c, leaf) => `<g transform="translate(0 -13)">${tuft(leaf)}</g>` + form('M-9 -16H9L6 0Q0 3 -6 0Z', c, { w: 2.2 });
const flower = (c, h = 30) => line(`M0 0V-${h}`, '#7f9b7c', 2.6) + form(cloud(0, -h, 6.5, 6.5, 6, 4), c, { w: 2 }) + dot(0, -h, 2.2, CREAM);
const bucket = (c, fs) => [-9, 0, 9].map((x, i) => `<g transform="translate(${x} -14) rotate(${x})">${flower(fs[i % fs.length], 24 + (i % 2) * 9)}</g>`).join('') + form('M-15 -22H15L11 0Q0 5 -11 0Z', c, { w: 2.4, shade: 'M-20 -30H-6V10H-20Z' });
const GOODS = {
  cafe: i => i % 3 === 0 ? form('M-8 -24H8V0Q0 3 -8 0Z', '#e9d9c2', { w: 2.2, in: flat('M-10 -14H10V6H-10Z', '#8a6a58') }) + form('M-9 -29H9V-23H-9Z', DARK, { w: 2 }) : i % 3 === 1 ? form('M-8 -15H8L6 0Q0 3 -6 0Z', ['#8dbdb8', '#e5a08a', '#eec27e'][i % 2], { w: 2.2 }) + line('M8 -12q7 0 5 6q-2 3 -6 2', INK, 2.2) : pot('#d98d94', LEAF[i % 3]),
  bakery: i => i % 3 === 0 ? form('M-15 0C-19 -16 -8 -20 0 -20C9 -20 19 -16 15 0Q0 4 -15 0Z', '#e0a868', { w: 2.2, in: line('M-7 -16l3 9M1 -18l3 10M9 -16l2 8', '#fbe2b4', 2.6) }) : i % 3 === 1 ? form('M-10 0L-7 -40Q0 -46 6 -40L10 0Z', '#d2955a', { w: 2.2, in: line('M-7 -30l13 -4M-8 -20l15 -4M-9 -10l16 -4', '#fbe2b4', 2.6) }) : form('M-13 0C-18 -12 -8 -19 0 -13C8 -19 18 -12 13 0Q8 -6 0 -5Q-8 -6 -13 0Z', '#c98a4e', { w: 2.2 }),
  florist: i => i % 2 ? pot(['#d98d94', '#8dbdb8', '#eec27e'][i % 3], LEAF[i % 3]) : bucket('#b5c6dc', [['#e5a08a', '#eec27e', '#d98d94'], ['#fbf0df', '#d98d94', '#b3a0c0']][(i >> 1) % 2]),
  books: i => [0, 1, 2, 3].map(k => { const h = 26 + ((i * 7 + k * 5) % 4) * 4, c = ['#c26f62', '#eec27e', '#7fa3bf', '#a9b98a', '#d98d94', '#fbf0df'][(i * 3 + k) % 6]; return `<g transform="matrix(1 -.5 0 1 ${-14 + k * 8} ${3 - k * 0})">${form(`M0 ${k * 4 - k * 4}V${-h}H8V0Z`, c, { w: 2 })}</g>`; }).map((s, k) => `<g transform="translate(0 ${-k * 4})">${s}</g>`).join('')
};

/* ---- windows ---- */
function win(side, a, b, z1, z2, o = {}) {
  const F = side === 'L' ? (p, q, r, s) => FL(p, q, r, s) : (p, q, r, s) => FR(p, q, r, s), m = (a + b) / 2, pt = (t, z) => side === 'L' ? [t, D, z] : [W, t, z];
  let s = face(F(a - .1, b + .1, z1 - 9, z2 + 9), CREAM) + face(F(a, b, z1, z2), o.lit ? '#ffdc93' : '#a9d0d8', { in: (o.lit ? '' : flat(P(pt(a + .1, z1 - 40), pt(a + .4, z1 - 40), pt(b, z2 + 30), pt(b - .3, z2 + 30)), '#fff', .4)) + flat(F(a, a + .26, z1, z2), CREAM) + flat(F(b - .26, b, z1, z2), CREAM) });
  s += line(L(pt(m, z1), pt(m, z2)) + L(pt(a, (z1 + z2) / 2 + 14), pt(b, (z1 + z2) / 2 + 14)), INK, 6.5) + line(L(pt(m, z1), pt(m, z2)) + L(pt(a, (z1 + z2) / 2 + 14), pt(b, (z1 + z2) / 2 + 14)), CREAM, 2.6);
  s += side === 'L' ? box(a - .12, D, z1 - 34, b - a + .24, .3, 24, WOOD) : box(W, a - .12, z1 - 34, .3, b - a + .24, 24, WOOD);
  for (let i = 0; i < 5; i++) { const t = a + .1 + i * (b - a - .2) / 4, c = i % 2 ? ['#e5a08a', '#d98d94', '#fbf0df'][i % 3] : LEAF[i % 3]; s += side === 'L' ? g(t, D + .15, z1 - 12, tuft(c, 10)) : g(W + .15, t, z1 - 12, tuft(c, 10)); }
  return s;
}

/* ---- parts ---- */
function ground() {
  const x0 = -.7, x1 = 8.7, y0 = -.7, y1 = 7.8, ry = 9.3; let t = '', r = '';
  for (let i = 0; i <= 9; i++) { t += line(L([x0 + i * 1.05, y0, 0], [x0 + i * 1.05, y1, 0]), '#c9beb8', 1.8); t += line(L([x0, y0 + i * .95, 0], [x1, y0 + i * .95, 0]), '#c9beb8', 1.8); }
  [[1, 6], [3, 7], [7, 3], [6, 6], [7, 1], [0, 7]].forEach(q => t += flat(P([x0 + q[0] * 1.05, y0 + q[1] * .95, 0], [x0 + (q[0] + 1) * 1.05, y0 + q[1] * .95, 0], [x0 + (q[0] + 1) * 1.05, y0 + (q[1] + 1) * .95, 0], [x0 + q[0] * 1.05, y0 + (q[1] + 1) * .95, 0]), '#d3c8c2'));
  for (let i = 0; i < 5; i++) r += flat(P([.4 + i * .62, y1, -16], [.72 + i * .62, y1, -16], [.72 + i * .62, ry, -16], [.4 + i * .62, ry, -16]), '#f7f1ea');
  r += flat(P([5, 8.75, -16], [6.6, 8.75, -16], [6.6, 8.87, -16], [5, 8.87, -16]), '#f7f1ea') + flat(P([x0, y1, -16], [x1, y1, -16], [x1, y1 + .3, -16], [x0, y1 + .3, -16]), '#5d4a6b', .2);
  return box(x0, y1, -50, x1 - x0, ry - y1, 34, '#a29cb0', { t: '#aea9bd', ti: r }) + box(x0, y0, -50, x1 - x0, y1 - y0, 50, '#cdbfb8', { t: '#e0d6d0', ti: t + flat(P([0, D, 0], [W, D, 0], [W, 0, 0], [W + 1, .7, 0], [W + 1, D + .75, 0], [.5, D + .75, 0]), '#5d4a6b', .16) }) +
    line(L([x0, y1 - .22, 0], [x1, y1 - .22, 0]), INK, 1.8);
}
function shopInside(b) {
  const S = SHOPS[b.shop], who = C.PRESETS[S.who]; let f = '', s = '';
  for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) f += flat(P([i / 2, j / 2, 0], [i / 2 + .5, j / 2, 0], [i / 2 + .5, j / 2 + .5, 0], [i / 2, j / 2 + .5, 0]), dk(S.floor, .1));
  s += face(P([0, 0, 4], [W, 0, 4], [W, D, 4], [0, D, 4]), S.floor, { in: f });
  s += face(FL(0, W, 0, G, 0), lt(S.inner, .2)) + face(FR(0, D, 0, G, 0), S.inner, { in: flat(FR(0, D, 0, 78, 0), mix(S.inner, b.trim, .45)) + line(L([0, 0, 78], [0, D, 78]), INK, 2) + flat(FR(0, D, 240, G, 0), '#5d4a6b', .14) });
  /* shelves on the left wall */
  for (const z of [92, 150, 208]) { s += box(0, 1.9, z, .5, 2.8, 7, WOOD); for (let i = 0; i < 5; i++) s += g(.28, 2.2 + i * .55, z + 7, GOODS[b.shop](i + z / 58 | 0), .95); }
  /* display table in the back */
  s += shadow(3.5, 1.9, 1.5, 1) + box(3.4, 1.8, 4, 1.5, 1, 60, WOOD) + [0, 1, 2].map(i => g(3.65 + i * .5, 2.4, 64, GOODS[b.shop](i * 2 + 1))).join('');
  /* keeper, counter, customer */
  s += person({ ...who, hat: b.shop === 'florist' ? 'bow' : who.hat }, 2.1, 3.45, 4, { dir: 'SW' });
  let pn = ''; for (let i = 1; i < 8; i++) pn += line(L([.75 + i * .35, 4.6, 14], [.75 + i * .35, 4.6, 66]), dk(b.trim, .3), 1.8);
  s += shadow(.8, 4, 2.9, .8) + box(.75, 3.95, 4, 2.8, .65, 72, lt(b.trim, .12), { li: pn }) + box(.66, 3.87, 76, 2.98, .81, 9, WOOD);
  if (b.shop === 'cafe') s += box(.8, 4, 85, .85, .5, 46, '#b9b6c4', { li: flat(FL(.9, 1.55, 95, 112, 4.5), '#5c5358') }) + box(.8, 4, 131, .85, .5, 8, '#c26f62') + g(1.25, 4.6, 85, form('M-6 -11H6L5 0H-5Z', CREAM, { w: 2 }));
  else s += [0, 1].map(i => g(1 + i * .5, 4.3, 85, GOODS[b.shop](i * 3 + (b.shop === 'florist' ? 1 : 0)))).join('');
  s += g(3, 4.3, 85, form('M-24 0C-24 -34 24 -34 24 0Z', '#dcebea', { w: 2.2, in: form('M-14 -10H14V0H-14Z', '#e5a08a', { w: 1.8, in: flat('M-16 -12H16V-6H-16Z', CREAM) }) + dot(0, -13, 3, '#c26f62') + line('M8 -22q8 5 9 13', '#fff', 3) }) + line('M-28 1H28', INK, 5) + line('M-28 1H28', CREAM, 2) + dot(0, -28, 3.4, INK));
  s += person(C.PRESETS[1], 4.3, 4.5, 4, { dir: 'NW' });
  /* lamps */
  for (const x of [1.3, 3.1, 4.9]) { const p = iso(x, 4.6, G); s += line(`M${p[0]} ${p[1]}v46`, INK, 2.6) + dot(p[0], p[1] + 66, 9, '#ffe7a8') + `<g transform="translate(${p[0]} ${p[1] + 46})">${form('M-6 0H6L20 18Q0 25 -20 18Z', b.trim, { w: 2.4 })}</g>`; }
  return s;
}
function shopFront(b) {
  const right = dk(b.wall, .1), S = SHOPS[b.shop], lit = b.night; let s = '';
  /* corner posts of the open side */
  s += box(0, D - .16, 0, .2, .2, G, b.wall);
  /* right wall */
  let br = ''; for (const q of [[1.9, 296], [4.6, 300], [.3, 290], [2.2, 60], [4.7, 116], [4.6, 40]]) br += line(L([W, q[0], q[1]], [W, q[0] - .28, q[1]]), dk(right, .3), 2);
  s += face(FR(0, D, 0, G), right, { in: flat(FR(0, D, 0, 26), dk(b.trim, .15)) + line(L([W, 0, 26], [W, D, 26]), INK, 2) + br + flat(FR(0, D, 200, G), '#5d4a6b', .1) });
  s += box(W - .2, D - .16, 0, .2, .2, G, b.wall);
  /* door */
  s += face(FR(3, 4.35, 0, 222), CREAM) + face(FR(3.1, 4.25, 0, 212), b.trim) + face(FR(3.25, 4.1, 62, 196), lit ? '#ffdc93' : '#a9d0d8', { in: lit ? '' : flat(P([W, 3.9, 40], [W, 3.65, 40], [W, 3.1, 210], [W, 3.35, 210]), '#fff', .4) }) + dot(...iso(W, 3.98, 46), 4.4, '#eec27e') + box(W, 2.95, 0, .42, 1.45, 9, '#d8c6ba');
  { const p = iso(W, 3.68, 104); s += `<g transform="matrix(1 -.5 0 1 ${p[0]} ${p[1]})">${line('M-10 -22L0 -34L10 -22', INK, 1.8)}${form('M-22 -22H22V-3H-22Z', CREAM, { w: 2 })}<text y="-8" text-anchor="middle" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="13" fill="${INK}">OPEN</text></g>`; }
  /* shop window with goods */
  s += face(FR(.45, 2.6, 66, 206), CREAM) + face(FR(.57, 2.48, 76, 196), lit ? '#ffdc93' : '#b7d8da', { in: flat(FR(.4, 2.6, 60, 90), WOOD) + [0, 1, 2, 3].map(i => g(W, 2.2 - i * .46, 90, GOODS[b.shop](i * 2 + (b.shop === 'florist' ? 0 : i)), 1.1)).join('') + (lit ? '' : flat(P([W, 2.3, 60], [W, 2.05, 60], [W, 1.2, 210], [W, 1.45, 210]) + P([W, 1.9, 60], [W, 1.8, 60], [W, .95, 210], [W, 1.05, 210]), '#fff', .35)) }) + box(W, .4, 58, .22, 2.25, 9, CREAM);
  /* awning */
  const n = 10, a = .3, e = 4.55, st = (e - a) / n; let aw = '';
  s += flat(FR(a, e, 176, 262), '#5d4a6b', .16);
  for (let i = 0; i < n; i++) { const y = a + i * st; aw += flat(P([W, y, 288], [W, y + st, 288], [W + .95, y + st, 236], [W + .95, y, 236]), i % 2 ? CREAM : b.trim); }
  s += face(P([W, e, 288], [W + .95, e, 236], [W, e, 236]), dk(b.trim, .3)) + face(P([W, a, 288], [W, e, 288], [W + .95, e, 236], [W + .95, a, 236]), CREAM, { in: aw });
  for (let i = n - 1; i >= 0; i--) { const y = a + i * st, p = iso(W + .95, y + st, 236), q = iso(W + .95, y, 236); s += form(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}v15C${q[0]} ${q[1] + 30} ${p[0]} ${p[1] + 30} ${p[0]} ${p[1] + 15}Z`, i % 2 ? dk(CREAM, .1) : dk(b.trim, .12), { w: 2.4 }); }
  /* sign band */
  s += box(-.08, -.08, G, W + .16, D + .16, 60, b.trim, { r: dk(b.trim, .22), t: '#cdb49e', li: line(L([-.1, D + .08, G + 7], [W + .1, D + .08, G + 7]) + L([-.1, D + .08, G + 53], [W + .1, D + .08, G + 53]), lt(b.trim, .5), 2) });
  const p = iso(3, D + .08, G + 15), sg = String(b.sign).trim(), sz = Math.min(42, 380 / Math.max(6, sg.length) * 1.35);
  if (sg) s += `<text transform="matrix(1 .5 0 1 ${p[0]} ${p[1]})" text-anchor="middle" font-family="'Mochiy Pop One','M PLUS Rounded 1c',sans-serif" font-size="${sz}" fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${esc(sg)}</text>`;
  { const q = iso(W + .08, 2.5, G + 15); s += `<g transform="matrix(1 -.5 0 1 ${q[0]} ${q[1]})"><text text-anchor="middle" font-family="'Mochiy Pop One','M PLUS Rounded 1c',sans-serif" font-size="27" fill="${CREAM}" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${S.label}</text></g>`; }
  return s;
}
function upperClosed(b) {
  const right = dk(b.wall, .12); let s = '', bl = '', br = '';
  for (const q of [[.5, 600], [2.6, 420], [3.4, 596], [5.5, 440], [.3, 430], [2.8, 520]]) bl += line(L([q[0], D, q[1]], [q[0] + .3, D, q[1]]), dk(b.wall, .25), 2);
  for (const q of [[.6, 600], [4.6, 430], [4.4, 596], [1, 420]]) br += line(L([W, q[0], q[1]], [W, q[0] - .28, q[1]]), dk(right, .3), 2);
  s += face(FL(0, W, U, T), b.wall, { in: bl + flat(FL(0, W, T - 16, T), '#5d4a6b', .14) }) + face(FR(0, D, U, T), right, { in: br + flat(FR(0, D, T - 16, T), '#5d4a6b', .14) });
  s += win('L', .7, 2.2, 462, 580, { lit: b.night }) + win('L', 3.3, 4.8, 462, 580, { lit: b.night }) + win('R', 2.7, 4.2, 462, 580, { lit: b.night });
  /* air conditioner and pipe */
  s += line(L([W, 1.9, U + 4], [W, 1.9, T]), INK, 9) + line(L([W, 1.9, U + 4], [W, 1.9, T]), CREAM, 4);
  s += box(W, .5, 480, .42, 1, 58, '#f3ece4') + `<g>${(() => { const p = iso(W + .42, 1, 509); return `<g transform="matrix(1 -.5 0 1 ${p[0]} ${p[1]})">${form('M-20 0a20 20 0 1 1 40 0a20 20 0 1 1-40 0Z', '#cfc8cc', { w: 2.2 })}${line('M-13 -13L13 13M13 -13L-13 13', INK, 1.8)}${dot(0, 0, 4, INK)}</g>`; })()}</g>`;
  /* roof terrace */
  let tl = ''; for (let i = 1; i < 6; i++) tl += line(L([i, 0, T], [i, D, T]) + L([0, i * .85, T], [W, i * .85, T]), '#d0b9a8', 1.6);
  s += face(P([0, 0, T], [W, 0, T], [W, D, T], [0, D, T]), '#e6d3c1', { in: tl });
  s += face(FL(0, W, T, T + 30, .18), dk(CREAM, .05)) + face(FR(0, D, T, T + 30, .18), dk(CREAM, .12)) + face(P([0, 0, T + 30], [W, 0, T + 30], [W, .18, T + 30], [.18, .18, T + 30], [.18, D, T + 30], [0, D, T + 30]), CREAM);
  /* stair hut */
  s += flat(P([.4, .4, T], [2.6, .4, T], [2.6, 2.3, T], [.4, 2.3, T]), '#5d4a6b', .2) + box(.3, .3, T, 1.9, 1.7, 118, lt(b.wall, .3), { r: b.wall, ri: face(FR(.7, 1.6, T, T + 92, 2.2), b.trim) + dot(...iso(2.2, .85, T + 42), 3.6, '#eec27e') }) + box(.18, .18, T + 118, 2.14, 1.94, 12, b.trim);
  /* laundry line */
  { const a = iso(2.9, .7, T + 118), c = iso(5.6, .7, T + 118), a0 = iso(2.9, .7, T), c0 = iso(5.6, .7, T), q = (t, h) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t + 14 * Math.sin(t * Math.PI) + h];
    s += line(`M${a0}L${a}M${c0}L${c}`, INK, 7) + line(`M${a0}L${a}M${c0}L${c}`, DARK, 3) + line(`M${a}Q${q(.5, 14)} ${c}`, INK, 2);
    [['#fbf0df', .2, 52], ['#8dbdb8', .45, 40], ['#e5a08a', .72, 56]].forEach(k => { const [x, y] = q(k[1], 2); s += form(`M${x - 18} ${y - 9}L${x + 18} ${y + 9}V${y + 9 + k[2]}Q${x} ${y + k[2] + 6} ${x - 18} ${y - 9 + k[2]}Z`, k[0], { w: 2.4, shade: `M${x - 22} ${y - 20}h13v100h-13Z` }) + line(`M${x - 12} ${y - 10}v8M${x + 12} ${y + 2}v8`, DARK, 3.4); }); }
  /* vegetable beds and a chair */
  for (const by of [2.9, 4]) { s += box(.6, by, T, 2.6, .62, 22, WOOD, { t: '#8a6a58' }); for (let i = 0; i < 6; i++) s += g(.85 + i * .42, by + .3, T + 20, tuft(LEAF[(i + by * 10) % 3 | 0], 11 + i % 2 * 3) + (i % 2 ? dot(3, -10, 3.2, '#c26f62') : '')); }
  s += box(4.2, 2.7, T, .8, .8, 30, b.trim) + box(4.2, 2.7, T + 30, .16, .8, 34, b.trim) + box(5.1, 3.6, T, .5, .5, 26, WOOD) + g(5.35, 3.85, T + 26, pot('#8dbdb8', LEAF[0]));
  /* front parapet */
  s += box(0, D - .18, T, W, .18, 30, CREAM) + box(W - .18, 0, T, .18, D, 30, CREAM);
  return s;
}
function upperOpen(b) {
  let s = '', pl = '', st = '';
  for (let i = 0; i < 10; i++) { if (i % 3 === 1) pl += flat(P([0, i / 2, U], [W, i / 2, U], [W, i / 2 + .5, U], [0, i / 2 + .5, U]), '#dfb78f'); pl += line(L([0, i / 2, U], [W, i / 2, U]), '#c4946f', 1.6); }
  for (let i = 0; i < 10; i += 2) st += flat(FR(i / 2, i / 2 + .5, U, T, 0), '#a5bd9c');
  s += face(P([0, 0, U], [W, 0, U], [W, D, U], [0, D, U]), '#e6c09b', { in: pl + flat(P([1.6, 0, U], [3.2, 0, U], [5, 3, U], [3.4, 3, U]), '#fff1cf', .45) });
  s += face(FR(0, D, U, T, 0), '#b3c8a8', { in: st + flat(FR(0, D, U, U + 12, 0), CREAM) + line(L([0, 0, U + 12], [0, D, U + 12]), INK, 1.8) });
  s += face(FL(0, W, U, T, 0), '#dbe3c8', { in: flat(FL(0, W, U, U + 12, 0), CREAM) + line(L([0, 0, U + 12], [W, 0, U + 12]), INK, 1.8) });
  s += face(P([-.14, -.14, T], [W, -.14, T], [W, 0, T], [0, 0, T], [0, D, T], [-.14, D, T]), CREAM);
  /* window */
  s += face(FL(1.5, 3.1, U + 92, U + 206, 0), CREAM) + face(FL(1.6, 3, U + 100, U + 198, 0), b.night ? '#6a6fa0' : '#b9dbe0', { in: b.night ? dot(...iso(2.6, 0, U + 172), 9, '#fff1c4') : `<path d="${cloud(...iso(2.3, 0, U + 100), 50, 26, 9, 15)}" fill="${LEAF[0]}"/>` }) + line(L([2.3, 0, U + 100], [2.3, 0, U + 198]), INK, 6) + line(L([2.3, 0, U + 100], [2.3, 0, U + 198]), CREAM, 2.4);
  /* kitchen on the left wall */
  s += box(0, .25, U, .75, 2, 72, '#f6e6d2', { ri: [0, 1, 2].map(i => line(FR(.35 + i * .62, .85 + i * .62, U + 10, U + 60, .75), '#c9ab9a', 2) + dot(...iso(.75, .6 + i * .62, U + 52), 2.6, INK)).join('') }) + box(0, .2, U + 72, .82, 2.1, 7, WOOD);
  s += g(.4, .75, U + 79, form('M-14 -20H14V0Q0 5 -14 0Z', '#c26f62', { w: 2.4 }) + line('M-18 -14h-5M18 -14h5', INK, 4) + form('M-15 -24Q0 -31 15 -24V-19H-15Z', '#d98d94', { w: 2.2 })) + g(.4, 1.8, U + 79, pot('#eec27e', LEAF[1]));
  s += box(0, .4, U + 156, .36, 1.7, 6, WOOD) + [0, 1, 2, 3].map(i => g(.2, .6 + i * .42, U + 162, GOODS.cafe(i), .8)).join('');
  /* bed */
  s += flat(P([3.8, .3, U], [5.9, .3, U], [5.9, 3, U], [3.8, 3, U]), '#5d4a6b', .2) + box(3.9, .1, U, 1.7, .16, 84, DARK) + box(3.9, .26, U, 1.7, 2.5, 26, WOOD) + box(3.95, .3, U + 26, 1.6, 2.4, 18, CREAM) + box(4.15, .4, U + 44, 1.2, .55, 13, '#fffaf2') + box(3.9, 1.15, U + 24, 1.7, 1.62, 26, '#d98d94', { t: '#e8a9a8', ti: [0, 1, 2].map(i => line(L([3.9, 1.5 + i * .45, U + 50], [5.6, 1.5 + i * .45, U + 50]), CREAM, 5)).join('') });
  s += face(FL(3.9, 4.6, U + 140, U + 196, 0), DARK) + face(FL(3.98, 4.52, U + 147, U + 189, 0), CREAM, { in: `<path d="${cloud(...iso(4.25, 0, U + 152), 16, 10, 7, 6)}" fill="#8dbdb8"/>` + dot(...iso(4.35, 0, U + 176), 5, '#e5a08a') });
  /* rug, sofa, table, lamp */
  { const c = iso(2.5, 3.7, U); s += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="104" ry="52" fill="#f6ead6" stroke="${INK}" stroke-width="2.600"/><ellipse cx="${c[0]}" cy="${c[1]}" rx="86" ry="43" fill="#8dbdb8"/>`; }
  s += box(.2, 2.75, U, .28, 1.9, 74, '#7fa3bf') + box(.2, 2.6, U, .95, .28, 50, '#7fa3bf') + box(.48, 2.88, U, .72, 1.5, 32, '#7fa3bf', { t: '#a6c0d4' }) + box(.5, 3.05, U + 32, .18, .55, 26, '#eec27e') + box(.2, 4.38, U, .95, .28, 50, '#7fa3bf');
  s += box(2.1, 3.3, U, .75, .75, 34, WOOD) + g(2.45, 3.65, U + 34, form('M-8 -13H8L6 0Q0 3 -6 0Z', CREAM, { w: 2.2 }));
  s += person(C.PRESETS[7], 3.95, 3.7, U, { dir: 'SW' });
  { const p = iso(5.5, 4.2, U); s += blob(5.5, 4.2, 22, U) + line(`M${p[0]} ${p[1]}v-128`, INK, 6) + line(`M${p[0]} ${p[1]}v-128`, DARK, 2.4) + `<g transform="translate(${p[0]} ${p[1]})">${form('M-15 0Q0 7 15 0Q0 -8 -15 0Z', DARK, { w: 2.4 })}${form('M-13 -152H13L24 -118Q0 -110 -24 -118Z', '#eec27e', { w: 2.6, shade: 'M-30 -160H-8L-14 -100H-30Z' })}</g>`; }
  /* low cut walls */
  s += box(0, D - .14, U, W, .14, 26, b.wall, { t: CREAM }) + box(W - .14, 0, U, .14, D, 26, b.wall, { t: CREAM });
  return s;
}
const stool = (x, y, c) => { const p = iso(x, y); return blob(x, y, 18) + `<g transform="translate(${p[0]} ${p[1]})">${line('M-10 0L-7 -34M10 0L7 -34M0 5V-30', INK, 6) + line('M-10 0L-7 -34M10 0L7 -34M0 5V-30', DARK, 2.4) + form('M-17 -38a17 8.5 0 1 1 34 0v5a17 8.500 0 1 1-34 0Z', c, { w: 2.4 })}</g>`; };
function propsNear(b) {
  let s = '';
  /* beside the open side: a small board and planter */
  s += box(-.35, 5.35, 0, .3, .9, 24, WOOD, { t: '#8a6a58' }) + [0, 1, 2].map(i => g(-.2, 5.5 + i * .3, 22, tuft(i === 1 ? '#e5a08a' : LEAF[i], 12))).join('');
  { const p = iso(5.35, 5.6); s += blob(5.35, 5.65, 30) + `<g transform="matrix(1 .5 0 1 ${p[0]} ${p[1]})">${line('M-20 4V-74M20 4V-74', INK, 6)}${form('M-23 -78H23V-8H-23Z', DARK, { w: 2.6 })}${form('M-17 -72H17V-15H-17Z', '#5c5358', { w: 2 })}${line('M-9 -60H9M-11 -28H11M-8 -22H8', CREAM, 2.4)}<g transform="translate(0 -36) scale(.6)">${GOODS[b.shop](0)}</g></g>`; }
  /* right side */
  if (b.shop === 'florist' || b.shop === 'books') { s += shadow(6.2, .5, .75, 2.1) + box(6.25, .5, 0, .6, 2, 40, WOOD) + [0, 1, 2, 3].map(i => g(6.55, .8 + i * .46, 40, GOODS[b.shop](i * 2))).join(''); }
  else { s += stool(6.6, .7, b.trim); const p = iso(6.75, 1.5); s += blob(6.75, 1.5, 32) + line(`M${p[0]} ${p[1]}v-58`, INK, 8) + line(`M${p[0]} ${p[1]}v-58`, DARK, 3.6) + `<g transform="translate(${p[0]} ${p[1] - 58})">${form('M-34 0a34 17 0 1 1 68 0v5a34 17 0 1 1-68 0Z', CREAM, { w: 2.6 })}${form('M-9 -14H7L5 0Q-1 3 -7 0Z', b.trim, { w: 2.2 })}<g transform="translate(16 2) scale(.8)">${GOODS.bakery(2)}</g></g>` + stool(6.75, 2.35, b.trim); }
  s += g(6.45, 4.85, 0, pot('#d98d94', LEAF[1]), 1.9);
  return s;
}
function tree(x, y) { const p = iso(x, y); return box(x - .5, y - .5, 0, 1, 1, 14, WOOD, { t: '#8a6a58' }) + `<g transform="translate(${p[0]} ${p[1] - 12})">${form('M-10 2C-6 -40 -8 -80 -12 -110H14C8 -80 8 -40 12 2Q0 8 -10 2Z', '#a9795c', { w: 2.8, shade: 'M-20 -120H-2L-2 10H-20Z' })}${form(cloud(-34, -140, 42, 34, 11, 13), LEAF[1], { w: 2.8, shade: 'M-100 -200H-52V-90H-100Z' })}${form(cloud(38, -134, 38, 32, 11, 12), LEAF[2], { w: 2.8 })}${form(cloud(2, -178, 52, 42, 13, 14), LEAF[0], { w: 2.8, shade: 'M-70 -240H-20C-38 -200 -20 -150 20 -132H-70Z' })}${line('M-10 -196q12 -9 24 1M20 -172q11 -8 20 1M-50 -142q10 -8 18 1M34 -132q10 -7 17 1M-16 -160q10 -7 18 1', '#5f7d5c', 2.4)}</g>`; }
function lamp(x, y, on) { const p = iso(x, y); return blob(x, y, 24) + `<g transform="translate(${p[0]} ${p[1]})">${line('M0 0V-236', INK, 10) + line('M0 0V-236', '#6f7f86', 5)}${form('M-13 2L-9 -20H9L13 2Q0 9 -13 2Z', '#6f7f86', { w: 2.6 })}${form('M-14 -262H14L10 -232H-10Z', on ? '#ffe7a0' : '#f6ead6', { w: 2.6 })}${form('M-20 -262Q0 -284 20 -262Z', '#6f7f86', { w: 2.6 })}${form('M8 -196q16 -4 26 4l-3 22q-14 5 -26 -2Z', '#d98d94', { w: 2.4 })}</g>`; }
function propsFar(b) {
  const p = iso(8.35, 4.6), bench = box(3.6, 7.3, 0, .12, .45, 30, '#6f7f86') + box(5.2, 7.3, 0, .12, .45, 30, '#6f7f86') + box(3.45, 7.25, 30, 2.05, .5, 8, WOOD);
  return tree(8.15, 1.1) + blob(8.35, 4.6, 22) + `<g transform="translate(${p[0]} ${p[1]})">${form('M-17 0V-62C-17 -84 17 -84 17 -62V0Q0 9 -17 0Z', '#c26f62', { w: 2.8, shade: 'M-30 -90H-6V10H-30Z', in: flat('M-20 -8H20V10H-20Z', '#8a4c4c') })}${line('M-8 -58H10', INK, 4)}${form('M-7 -44H9V-32H-7Z', CREAM, { w: 1.8 })}</g>` + bench + lamp(1.9, 7.5, b.night) + tree(.45, 7.3);
}
/* o.walker: { cfg, x, y, dir, walk } */
function walker(w) { return w ? person(w.cfg, w.x, w.y, 0, { dir: w.dir, walk: w.walk }) : ''; }
/* night: one dusk sheet with holes where rooms are lit */
function dusk(b) {
  if (!b.night) return '';
  const holes = [FL(.2, W - .2, 0, G), FL(-.08, W + .08, G, U, D + .08), FR(-.08, D + .08, G, U, W + .08)];
  if (b.inside) holes.push(P([0, 0, T], [W, 0, T], [W, 0, U + 26], [W, D, U + 26], [0, D, U + 26], [0, D, T]));
  else holes.push(FL(.7, 2.2, 462, 580), FL(3.3, 4.8, 462, 580), FR(2.7, 4.2, 462, 580));
  holes.push(FR(.57, 2.48, 76, 150), FR(3.25, 4.1, 62, 150));
  const q = iso(1.9, 7.5), a = iso(3, 6.1), pool = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r / 2}" fill="url(#pool)"/>`;
  return `<defs><radialGradient id="pool"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><path fill-rule="evenodd" d="M-6000 -6000H8000V8000H-6000Z${holes.join('')}" fill="#4d4c8a" style="mix-blend-mode:multiply" opacity=".78"/><g>${holes.map(h => flat(h, '#ffc869', .13)).join('')}${pool(a[0], a[1], 250)}${pool(q[0], q[1], 170)}<circle cx="${q[0]}" cy="${q[1] - 247}" r="74" fill="url(#pool)"/></g>`;
}
function layers(cfg) {
  const b = { ...DEFAULT, ...cfg };
  return { back: ground() + `<g data-part="shop-inside">${shopInside(b)}</g><g data-part="shop-front">${shopFront(b)}</g><g data-part="upper">${b.inside ? upperOpen(b) : upperClosed(b)}</g><g data-part="props">${propsNear(b)}</g>`, front: `<g data-part="street">${propsFar(b)}</g>` + dusk(b) };
}
const BOX = '-90 -450 1360 1500';
const svg = (cfg, o = {}) => { const l = layers(cfg); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX}"${o.size ? ` width="${o.size[0]}" height="${o.size[1]}"` : ''}>${l.back}${walker(o.walker)}${l.front}</svg>`; };
/* the building alone, for placing in a town. The lit interior is marked so a night tint can skip it. */
function core(cfg) { const b = { ...DEFAULT, ...cfg }; return '\u0001' + shopInside(b) + '\u0002' + shopFront(b).replace(/<text[^]*?<\/text>/g, '\u0001$&\u0002') + (b.inside ? upperOpen(b) : upperClosed(b)) + propsNear(b); }
const api = { layers, walker, svg, core, SHOPS, WALLS, TRIMS, DEFAULT, kit: { GOODS, person, stool, pot, tuft, flower, bucket, blob, esc } };
if (node) module.exports = api; else root.Building = api;
})(typeof window !== 'undefined' ? window : globalThis);
