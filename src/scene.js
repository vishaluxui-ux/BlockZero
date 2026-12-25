/* The BlockZero world (hills, town, river, new district, heritage quarter, land for sale, beach and sea): where each asset stands, which layer it is drawn in, and the traffic and people moving between layers. */
(function (root) {
const node = typeof module !== 'undefined', T = node ? require('./town.js') : root.Town, W = node ? require('./world.js') : root.World, D = node ? require('./sacred.js') : root.Sacred, Land = node ? require('./land.js') : root.Land, C = node ? require('./chibi.js') : root.Chibi, { iso, L } = node ? require('./room.js') : root.Room;
const { place, art: a } = T, w = W.art, { GRASS, SAND, SEA, DEEP, EARTH } = W.C;
/* world edges, the pavement line of the town, the waterline and the river strip; X1 moves right as the city grows into districts of land (from XL on) */
const XL = Land.X0, ZW = Land.ZW; let city = Land.cityNew(), X1 = XL + ZW;
const Y0 = -20, YT = 34.8, YS = 39.8, Y1 = 58, RV = [34.4, 40.9], RX = [[15.2, 19.2], [57, 61]], RY = [[8.4, 12.4], [22.4, 26.4]];
const LOTS = [
  ['office', 1, 1.6, 1], ['theatre', 7.4, .6, 1], ['factory', 21, 1.6, 1], ['flats', 29.7, 1.6, 1],
  ['park', .4, 13.6, 2], ['coffee', 9.2, 16.6, 2], ['bakery', 21.2, 16.6, 2], ['toys', 28.4, 16.6, 2],
  ['grocery', .8, 28, 3], ['clinic', 8.6, 29, 3], ['florist', 21.2, 28, 3], ['cottage', 29.4, 28.6, 3],
  ['hospital', 41.5, 1.1, 1], ['police', 50.6, 1.4, 1], ['brick', 62, 2, 1], ['tower', 67, 2, 1], ['containers', 72.6, 1.8, 1],
  ['garden', 41.3, 13, 2], ['rowhouses', 50.4, 15.6, 2], ['courtyard', 61.8, 14, 2], ['villa', 70.5, 13.4, 2],
  ['bungalow', 41.6, 28.1, 3], ['terrace', 51, 28.2, 3], ['rowhouses', 62.2, 28.4, 3], ['cottage', 71.4, 28.6, 3],
  ['temple-south', 80.6, 12.9, 2], ['temple-north', 91, 12.9, 2], ['temple-jain', 99.6, 12.9, 2], ['masjid', 109.6, 12.9, 2],
  ['fort-red', 80.4, .2, 1], ['statue-buddha', 97.4, 2.6, 1], ['statue-christ', 105.4, 2.6, 1], ['statue-mahavir', 113, 2.6, 1],
  ['deepstambh', 82.6, 29.6, 3], ['statue-ganesha', 88.4, 29.2, 3], ['statue-nandi', 95, 29.6, 3], ['deepstambh', 101.4, 29.6, 3],
  ['pagoda', 88, -19.8, 0], ['fort-hill', 79.8, -12.9, 0], ['stupa', 93.6, -9.8, 0], ['church', 103.2, -10, 0], ['temple-mahavir', 109.6, -12, 0],
  ['mountain', .6, -18.6, 0], ['lake', 21.5, -15.6, 0], ['pond', 42.4, -19.4, 0], ['farmhouse', 42, -8.6, 0], ['aframe', 65.6, -7.2, 0], ['mountain', 65.4, -19.4, 0],
  ['beach', 21.6, 35, 4], ['island', 2.6, 45.6, 4], ['lighthouse', 50.4, 46.4, 4], ['houseboat', 65, 42.6, 4], ['ferry', 24, 52, 4], ['sailboat', 41.6, 47.6, 4]
];
/* places to visit that are part of the ground */
const SPOTS = [['river', 34.5, 14.2], ['sea', 26, 42.4], ['ocean', 64, 47.6]];
const topOf = { garden: () => a.flat(a.FT(0, 0, 9, 7), GRASS) + T.A.garden.top(), lighthouse: () => w.lighthouse(1.4, 1.3) };
const lot = (l, night) => place(l[1], l[2], T.run(topOf[l[0]] || T.A[l[0]].top || T.A[l[0]].draw, night));
const tree = (k, x, y) => [x, y, () => a.blob(.5, .5, 40) + a.g(.5, .5, 0, T.T[k])];
/* small things: [x, y, draw]; x, y is the tile corner */
const pine = (x, y, k = .9) => [x, y, () => w.pine(.5, .5, k)], palm = (x, y, k = 1) => [x, y, () => a.blob(.5, .5, 36) + a.g(.5, .5, 0, w.palmArt, k)], put = (x, y, f) => [x, y, f];
const RIDGE = [[13.6, -13], [13.8, -9.6], [13.3, -6], [13.9, -2.4], [20, -12.6], [19.8, -8], [20, -3], [32.6, -12.8], [32.8, -9], [32.4, -4.6], [32.9, -1.6], [41.3, -13], [44.6, -12.6], [48, -13], [52, -12.4], [55.4, -13], [55.8, -8.4], [55.6, -2], [61.6, -12.6], [61.8, -9.4], [61.7, -1.8], [64.8, -10.2], [1, -1.8], [4.6, -1.5], [9.6, -1.9]];
const ROWS = {
  0: [...RIDGE.map((p, i) => pine(p[0], p[1] < -3 ? p[1] * 1.45 : p[1], .8 + i % 4 * .12)), tree('oak', 24, -1.8), tree('maple', 28, -1.8), tree('blossom', 30.4, -1.9), tree('oak', 48.6, -1.9), tree('oak', 72, -1.8), tree('maple', 75.6, -1.9), put(26, -1.2, () => w.rock(.4, .4, .7)), put(53, -15, () => w.rock(.4, .4, 1)), tree('oak', 49.6, -16.4), tree('blossom', 52.6, -10.6), tree('maple', 29.4, -5.4), tree('oak', 25, -4.8), tree('blossom', 7, -5.6), tree('oak', 3, -5), tree('oak', 73, -5.8), tree('blossom', 75.8, -4.6)],
  1: [tree('poplar', .1, .3), tree('oak', 13.6, 5), tree('poplar', 13.6, 1.4), tree('blossom', 19.5, 5.2), tree('poplar', 19.5, 1.6), tree('pine', 28.2, 2), tree('pine', 28.3, .6), tree('maple', 33.6, 5), tree('poplar', 49.4, .2), tree('oak', 56, .1), tree('poplar', 61.1, .3), tree('oak', 66, .4), tree('pine', 71.6, .2)],
  2: [tree('oak', 9.4, 14.6), tree('maple', 11.4, 14.8), tree('blossom', 13.5, 15.4), tree('oak', 13.6, 18.8), tree('maple', 19.5, 19), tree('blossom', 19.5, 15), tree('pine', 22, 14.5), tree('oak', 24.6, 14.6), tree('maple', 26.7, 18), tree('pine', 27, 14.6), tree('blossom', 30, 14.6), tree('oak', 33.5, 18.6), put(35, 17, () => w.bridge(0, 5.3, 0, 1.4)), tree('oak', 52, 13.6), tree('blossom', 55, 13.5), tree('maple', 57 - 1.2, 18.6), tree('pine', 62, 12.9), tree('oak', 69, 12.9)],
  3: [tree('blossom', 13.6, 28.6), tree('oak', 13.6, 31.8), tree('oak', 19.5, 28.8), tree('blossom', 19.5, 32), tree('maple', 28, 28.4), tree('oak', 27.9, 31.4), tree('maple', 48.7, 28.2), tree('oak', 48.8, 31.6), tree('blossom', 55.9, 32), tree('oak', 69.4, 29), tree('blossom', 69.4, 32.2), tree('maple', 77 - .1, 32)],
  4: [palm(1, 36), palm(4, 37.4, .9), palm(12.8, 36), palm(20, 36.6, .9), palm(33, 36.4), palm(42, 36.2, .95), palm(46, 37, .85), palm(55.6, 36.4), palm(62, 36.6, .9), palm(76, 36), palm(73, 37.2, .85), put(7, 35.2, () => w.hut(0, 0, '#d98d94')), put(9.2, 35.2, () => w.hut(0, 0, '#8dbdb8')), put(6, 37.5, () => w.towel(0, 0, '#7fa3bf') + w.parasol(-.3, .4, '#d98d94')), put(10, 37.6, () => w.towel(0, 0, '#a9b98a') + w.parasol(-.3, .4, '#eec27e')), put(43.6, 37.4, () => w.towel(0, 0, '#d98d94') + w.parasol(-.3, .4, '#7f9b7c')), put(48.6, 35.3, () => w.hut(0, 0, '#eec27e')), put(50.8, 35.3, () => w.hut(0, 0, '#a48db3')), put(52.6, 37.4, () => w.castle(.4, .4)), put(65.6, 37.3, () => w.towel(0, 0, '#eec27e') + w.parasol(-.3, .4, '#c26f62')), put(70, 38.3, () => w.jetty(0, 0, 4.4)), put(33.4, 42, () => w.rowboat()), put(72, 45.2, () => w.sailboat('#5f9b98')), put(31, 44.4, () => w.sailboat('#6d86ab')), put(46, 43.6, () => w.buoy(0, 0)), put(27.6, 47, () => w.fish(0, 0)), put(74, 51, () => w.fish(0, 0)), put(67, 53, () => w.whale(0, 0)), put(54.4, 53.6, () => w.buoy(0, 0))]
};
/* the heritage quarter: gardens around the statues, trees by the temples, palms on its beach */
ROWS[0].push(...[[97, -17], [101, -15.6], [106, -17.4], [110, -15.4], [115, -17], [118.4, -14], [84, -17.4], [80.6, -16]].map((p, i) => pine(p[0], p[1], .85 + i % 3 * .12)), tree('blossom', 101.6, -1.9), tree('oak', 92.4, -1.9), tree('blossom', 118.4, -1.8));
ROWS[1].push(tree('blossom', 95, .8), tree('oak', 95, 5.4), tree('maple', 101.6, 1), tree('blossom', 101.6, 5.2), tree('oak', 109.4, 1), tree('maple', 109.4, 5.4), tree('blossom', 117.6, 1), tree('oak', 117.6, 5.4));
ROWS[2].push(tree('poplar', 78.6, 14), tree('poplar', 78.6, 19));
ROWS[3].push(tree('oak', 80.4, 31.8), tree('blossom', 85.6, 28), tree('oak', 86, 32), tree('blossom', 92.6, 28), tree('maple', 92.6, 32), tree('oak', 99.4, 28), tree('blossom', 104.6, 32), tree('maple', 106, 28.4), tree('oak', 110, 31.6), tree('blossom', 113, 28.2), tree('maple', 117.6, 31.4), put(108, 29.8, () => D.plaza(0, 0, 2.4, 2.4) + D.pennant(1.2, 1.2, 0, '#e59a5c', 2)));
ROWS[4].push(palm(80.6, 36.4), palm(86, 37.2, .9), palm(94, 36, .95), palm(103, 37, .9), palm(110, 36.2), palm(117, 37, .9), put(90, 35.4, () => w.hut(0, 0, '#eec27e')), put(98, 37.4, () => w.towel(0, 0, '#a9b98a') + w.parasol(-.3, .4, '#7fa3bf')));
/* trees, palms and the land office around the plots of district z */
const around = (z, n) => { const x = XL + z * ZW, t = (k, a, y) => tree(k, x + a, y), m = z % 2; return {
  0: [...[[1, -18.4], [5, -16.6], [9, -18.6], [13, -16.4], [17.4, -18], [21.6, -15.8]].map((p, i) => pine(x + p[0], p[1], .85 + (i + z) % 3 * .12)), t('oak', 14.8, -3.4), t('blossom', m ? 8.2 : 15, -7.6)],
  1: [], 2: [t('maple', 11.4 + (m ? .2 : 0), 14), t('oak', 11.5, 18)], 3: [t('blossom', 7.5, 28.6), t('maple', 15.3, 31.6), t('oak', 23.2, 29)],
  4: [palm(x + (m ? 1 : 10.4), 36), palm(x + (m ? 12 : 21.6), 36.8, .9), ...(z ? [put(x + 4, 35.3, () => w.hut(0, 0, '#d98d94')), put(x + 6.4, 35.3, () => w.hut(0, 0, '#8dbdb8')), put(x + 5, 37.6, () => w.towel(0, 0, '#a9b98a') + w.parasol(-.3, .4, '#eec27e'))] : [put(x + 13.4, 35.2, () => Land.office()), put(x + 18.2, 35.6, () => T.A['sign-soon'].draw())])]
}[n]; };
const lots = () => Land.plots(city);
const at = (x, y, f) => [x, y, f], one = f => () => f(.2, .1);
const PROPS = {
  a: [at(.6, 8, one(a.lamp)), at(3, 7.9, one(a.post)), at(6.6, 8, one(a.lamp)), at(12.6, 8, one(a.lamp)), at(14.7, 7.9, one(a.signal)), at(20, 8, one(a.lamp)), at(23, 7.95, () => a.bike(.6, .1)), at(27, 8, one(a.lamp)), at(29, 7.9, one(a.bin)), at(33.4, 8, one(a.lamp)), put(34.4, 8.4, () => w.railL(0, 6.5, .05, 0, 40, '#f8f0e2')), at(43, 8, one(a.lamp)), at(49.6, 8, one(a.lamp)), at(56.5, 7.9, one(a.signal)), at(64, 8, one(a.lamp)), at(71, 8, one(a.lamp)), at(74, 7.9, one(a.bin))],
  b: [at(2, 12.5, one(a.lamp)), at(8.3, 12.5, one(a.lamp)), at(10.6, 12.5, one(a.bin)), at(19.5, 12.6, one(a.signal)), at(24, 12.5, one(a.lamp)), at(28.4, 12.5, one(a.hydrant)), at(31, 12.5, one(a.lamp)), put(34.4, 12.35, () => w.railL(0, 6.5, .05, 0, 40, '#f8f0e2')), at(45, 12.5, one(a.lamp)), at(53, 12.5, one(a.lamp)), at(61.3, 12.6, one(a.signal)), at(67.5, 12.5, one(a.lamp)), at(76, 12.5, one(a.lamp))],
  c: [at(2.4, 22, one(a.lamp)), at(6, 21.7, one(a.bin)), at(9, 22, one(a.lamp)), at(14.7, 21.9, one(a.signal)), at(20.4, 22, one(a.lamp)), at(23, 21.9, one(a.post)), at(27, 22, one(a.lamp)), at(33.4, 22, one(a.lamp)), put(34.4, 22.4, () => w.railL(0, 6.5, .05, 0, 40, '#f8f0e2')), at(43, 22, one(a.lamp)), at(50, 21.9, one(a.post)), at(53, 22, one(a.lamp)), at(56.5, 21.9, one(a.signal)), at(65, 22, one(a.lamp)), at(73, 22, one(a.lamp))],
  d: [at(1, 26.5, one(a.lamp)), at(3.4, 26.5, () => a.busStop()), at(10.6, 26.5, one(a.lamp)), at(19.5, 26.6, one(a.signal)), at(22.5, 26.5, one(a.lamp)), at(26, 26.5, one(a.hydrant)), at(30, 26.5, one(a.lamp)), put(34.4, 26.35, () => w.railL(0, 6.5, .05, 0, 40, '#f8f0e2')), at(44, 26.5, one(a.lamp)), at(52, 26.5, one(a.lamp)), at(61.3, 26.6, one(a.signal)), at(63.4, 26.5, () => a.busStop()), at(74, 26.5, one(a.lamp))],
  e: [at(.5, 34.3, one(a.lamp)), at(8, 34.25, one(a.lamp)), at(14.5, 34.3, one(a.lamp)), at(20.2, 34.3, one(a.lamp)), at(28, 34.3, one(a.lamp)), at(43, 34.3, one(a.lamp)), at(50, 34.3, one(a.lamp)), at(64, 34.3, one(a.lamp)), at(72, 34.3, one(a.lamp))]
};
for (const [n, y] of [['a', 8], ['b', 12.5], ['c', 22], ['d', 26.5], ['e', 34.3]]) PROPS[n].push(...[79, 90, 98.7, 108.6, 118.8].map(x => at(x, y, one(a.lamp))));
const lampsAt = n => ({ a: 8, b: 12.5, c: 22, d: 26.5, e: 34.3 })[n], ownLamps = n => Array.from({ length: city.zones }, (_, z) => [8, 16, 23.8].map(x => at(XL + z * ZW + x, lampsAt(n), one(a.lamp)))).flat();
function ground() {
  const { pave, dash, zebra, kerb, flat, FT, FL, FR, face, line, ROAD } = a, blocks = [], edge = '#4b3832';
  const xs = [[-.4, RX[0][0]], [RX[0][1], RV[0]], [RV[1], RX[1][0]], [RX[1][1], X1]], ys = [[-.4, RY[0][0]], [RY[0][1], RY[1][0]], [RY[1][1], YT]];
  for (const x of xs) for (const y of ys) blocks.push([x[0], y[0], x[1], y[1]]);
  /* the sides of the slab, then hills, streets, sand and sea */
  let s = face(FL(-.4, X1, -44, 0, Y1), '#4f86a8', { w: 3 }) + [[Y0, -.4, EARTH], [-.4, YT, '#cdbfb8'], [YT, YS, '#d8bf92'], [YS, 50, '#7db4c0'], [50, Y1, '#4f86a8']].map(q => flat(FR(q[0], q[1], -44, 0, X1), a.dk(q[2], .2))).join('') + line(L([X1, Y0, 0], [X1, Y0, -44], [X1, Y1, -44], [X1, Y1, 0]), edge, 3);
  s += flat(FT(-.4, Y0, X1, 0), GRASS) + flat(FT(-.4, -.4, X1, YT), ROAD) + flat(FT(-.4, YT, X1, Y1), SAND) + flat(FT(RV[0], -.4, RV[1], YT), GRASS);
  s += w.grassMarks(-.4, Y0, X1, 19.4, Math.round(X1 * 1.55)) + w.grassMarks(34.4, 0, 1.2, 34, 12) + w.grassMarks(39.8, 0, 1.1, 34, 12);
  const N = 110, len = YS + 1 - Y0, side = x => Array.from({ length: N + 1 }, (_, i) => { const y = Y0 + len * i / N; return [x + Math.sin((y + 14) * .52) * .22, y]; });
  s += w.stream(side(35.9), side(39.5), Array.from({ length: 38 }, (_, i) => a.g(37.7 + (w.rnd(i + 3) - .5) * 1.8, Y0 + .8 + i * 1.58, 0, line('M20 -10Q8 -8 0 0T-20 10', '#ffffff', 3.4))).join(''));
  s += w.shore(-.4, X1, YS, Y1, 1) + flat(w.pathOf([...w.coast(-.4, X1, 50, .5, 2, Math.round(X1 * 1.17)), [X1, Y1], [-.4, Y1]].map(p => iso(...p))) + 'Z', '#74aec5') + flat(w.pathOf([...w.coast(-.4, X1, 52, .5, 4, Math.round(X1 * 1.17)), [X1, Y1], [-.4, Y1]].map(p => iso(...p))) + 'Z', DEEP);
  s += w.wavelets(0, 42, X1 - 1, 8, Math.round(X1 * .77)) + w.wavelets(0, 52, X1 - 1, 5.6, Math.round(X1 * .58), '#9cc9dc', 1.2);
  /* roads over the river, through the hills and out across the sea */
  for (const [y0, y1] of RY) s += flat(FL(RV[0], RV[1], -16, 0, y1), '#8d8390') + face(FT(RV[0], y0, RV[1], y1), ROAD);
  for (const [x0, x1] of RX) { s += face(FT(x0, Y0, x1, -.4), ROAD) + face(FT(x0, YT, x1, YS - .4), ROAD); }
  s += blocks.map(b => pave(...b)).join('');
  /* lawns behind the shops and around the homes */
  s += [[9, 13.9, 14, 16.3], [20.6, 13.9, 34.2, 16.3], [27.6, .2, 29.4, 6.4], [27.5, 28, 29, 33], [50.6, 13.2, 56.8, 15.4], [61.3, .1, 77.6, 1.7], [48.2, 28, 50, 33.4], [68.8, 28.2, 70.6, 33.4], [94.6, .3, 119.5, 7.4], [80.2, 27.6, 119.5, 33.6], [XL + .2, 0, X1 - .2, 7.5], [XL + .2, 12.75, X1 - .2, 21.4], [XL + .2, 27.5, X1 - .2, 33.8]].map(b => flat(FT(...b), GRASS)).join('');
  const mids = RX.map(q => (q[0] + q[1]) / 2);
  for (const [y0, y1] of RY) { const m = (y0 + y1) / 2; s += dash(-.4, m, RX[0][0] - 1.6, m) + dash(RX[0][1] + 1.6, m, RX[1][0] - 1.6, m) + dash(RX[1][1] + 1.6, m, X1, m); for (const [x0, x1] of RX) s += zebra(x0 - 1.3, y0, 'x', 4) + zebra(x1 + .1, y0, 'x', 4) + zebra(x0, y0 - 1.3, 'y', 4) + zebra(x0, y1 + .1, 'y', 4); }
  for (const mx of mids) for (const [p, q] of [[Y0, 6.8], [14, 20.8], [28, YS - .6]]) s += dash(mx, p, mx, q);
  return s + blocks.map(b => kerb(L([b[0], b[1], 0], [b[2], b[1], 0], [b[2], b[3], 0], [b[0], b[3], 0], [b[0], b[1], 0]))).join('') + line(L([X1, Y0, 0], [X1, Y1, 0], [-.4, Y1, 0], [-.4, Y0, 0], [X1, Y0, 0]), edge, 3);
}
/* the sea bridges: deck and far rail go under the cars, the near rail over them */
const SB = [YS - .4, Y1];
const deck = i => { const [x0, x1] = RX[i], { flat, FT, FR, face, box, ROAD, dash } = a; let s = flat(FT(x0 + .3, SB[0], x1 + .9, SB[1]), '#3f6f8a', .28); for (let y = SB[0] + 2; y < SB[1]; y += 4) s += box(x1 - .5, y, -10, .5, .7, 14, '#b9b0b8'); return s + face(FT(x0, SB[0], x1, SB[1]), ROAD) + flat(FT(x0, SB[0], x0 + .3, SB[1]), '#e0d6d0') + flat(FT(x1 - .3, SB[0], x1, SB[1]), '#e0d6d0') + face(FR(SB[0], SB[1], -16, 0, x1), '#a9a0a8') + dash((x0 + x1) / 2, SB[0], (x0 + x1) / 2, SB[1]) + w.railR(SB[0], SB[1], x0 + .08, 0, 34, '#f8f0e2'); };
const parapet = i => w.railR(SB[0], SB[1], RX[i][1] - .08, 0, 34, '#f8f0e2');
const items = l => [...l].sort((p, q) => p[0] + p[1] - q[0] - q[1]).map(i => place(i[0], i[1], i[2]())).join('');
const sites = new Set(); /* plots where the builders are at work */
const row = (n, side, night) => {
  const inside = x => side === (x < 17 ? 'L' : x < 59 ? 'M' : x < XL ? 'R' : 'N');
  const all = [...LOTS.filter(l => l[3] === n && inside(l[1])).map(l => ({ x0: l[1], x1: l[1] + T.A[l[0]].w, y0: l[2], y1: l[2] + T.A[l[0]].d, s: () => lot(l, night) })), ...(side === 'N' ? lots().filter(p => p.row === n).map(p => ({ x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + p.d, s: () => Land.art(p, night, sites.has(p.id) && 'site', topOf[p.use]) })) : []), ...(side === 'N' ? Array.from({ length: city.zones }, (_, z) => around(z, n)).flat() : ROWS[n].filter(i => inside(i[0]))).map(i => ({ x0: i[0], x1: i[0] + 1, y0: i[1], y1: i[1] + 1, s: () => T.run(() => place(i[0], i[1], i[2]()), night) }))];
  /* draw a thing only once nothing left still stands behind it */
  let out = ''; while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .05 && q.y0 < p.y1) || (q.y1 <= p.y0 + .05 && q.x0 < p.x1)))); if (k < 0) k = 0; out += all.splice(k, 1)[0].s(); }
  if (n === 4 && side !== 'N') out = (side === 'L' ? '' : T.run(() => parapet(side === 'M' ? 0 : 1), night)) + out + (side === 'R' ? '' : T.run(() => deck(side === 'L' ? 0 : 1), night));
  return out;
};
/* static layers in drawing order; the odd names are slots that movers are dropped into */
const rowOf = n => [n + 'L', 'c' + n, n + 'M', 'k' + n, n + 'R'];
const ORDER = ['ground', ...rowOf(0), ...rowOf(1), 'w1', 'a', 'v1', 'b', 'w2', ...rowOf(2), 'w3', 'c', 'v2', 'd', 'w4', ...rowOf(3), 'w5', 'e', ...rowOf(4)];
function layer(name, night) { if (name === 'ground') return T.run(ground, night); if (/^\d[LMRN]$/.test(name)) return row(+name[0], name[1], night) + (name[1] === 'R' ? `<g class="land">${row(+name[0], 'N', night)}</g>` : ''); if (PROPS[name]) return T.run(() => items([...PROPS[name], ...ownLamps(name)]), night); return ''; }
const slot = (y, x) => { const c = x < 38 ? 'c' : 'k'; return y < -1 ? c + 0 : y < 6.9 ? c + 1 : y < 8.2 ? 'w1' : y < 12.45 ? 'v1' : y < 13.7 ? 'w2' : y < 20.9 ? c + 2 : y < 22.2 ? 'w3' : y < 26.45 ? 'v2' : y < 27.9 ? 'w4' : y < 33.3 ? c + 3 : y < 35.5 ? 'w5' : c + 4; };

/* ---- traffic: keeps left, stops at red and behind the car in front ---- */
const LANES = [
  { ax: 'x', dir: 1, at: 8.8, stops: [13.6, 55.4] }, { ax: 'x', dir: -1, at: 10.75, stops: [62.6, 20.8] }, { ax: 'x', dir: 1, at: 22.8, stops: [13.6, 55.4] }, { ax: 'x', dir: -1, at: 24.75, stops: [62.6, 20.8] },
  { ax: 'y', dir: 1, at: 17.55, stops: [6.8, 20.8] }, { ax: 'y', dir: -1, at: 15.55, stops: [14, 28] },
  { ax: 'y', dir: 1, at: 59.35, stops: [6.8, 20.8] }, { ax: 'y', dir: -1, at: 57.35, stops: [14, 28] }
];
const V = { red: [2.95, b => a.car('#c26f62', b)], taxi: [2.95, b => a.car('#eec27e', b, 1)], green: [2.95, b => a.car('#a9b98a', b)], pink: [2.95, b => a.car('#e0a3a8', b)], cream: [2.95, b => a.car('#ead9bf', b)], blue: [2.95, b => a.car('#7fa3bf', b)], van: [3.45, b => a.van('#7fa3bf', b)], van2: [3.45, b => a.van('#7f9b7c', b)], bus: [5.3, b => a.bus('#eec27e', b)], ambulance: [3.45, b => w.ambulance(b)], police: [2.95, b => w.policeCar(b)] };
const CARS = [['red', 0, 3], ['van', 0, 24], ['taxi', 1, 28], ['green', 1, 6], ['bus', 2, 2], ['pink', 2, 25], ['cream', 3, 30], ['van2', 3, 9], ['blue', 4, 2], ['green', 4, 17], ['red', 5, 31], ['cream', 5, 12], ['ambulance', 0, 46], ['pink', 0, 68], ['police', 1, 50], ['cream', 1, 70], ['blue', 2, 44], ['taxi', 2, 66], ['green', 3, 52], ['bus', 3, 70], ['cream', 4, 44], ['blue', 5, 50], ['blue', 6, -8], ['red', 6, 16], ['van', 6, 46], ['pink', 7, 4], ['van2', 7, 32], ['green', 7, 52], ['taxi', 0, 96], ['blue', 0, 112], ['red', 1, 92], ['pink', 1, 110], ['green', 2, 90], ['van', 2, 108], ['blue', 3, 88], ['bus', 3, 104], ['cream', 0, 134], ['green', 1, 132], ['taxi', 2, 130], ['red', 3, 136]].map(([k, l, p]) => ({ kind: k, lane: LANES[l], p, len: V[k][0], v: 0 }));
const WALK = [[0, 7.7, .4, 14, 1], [1, 7.75, 20.2, 33.6, -1], [2, 13.1, 1, 14, -1], [3, 13.1, 20.4, 33, 1], [4, 21.45, 1, 14, 1], [5, 21.55, 20.2, 33.8, -1], [6, 27.3, 8, 14.2, 1], [7, 27.3, 20.4, 33, -1], [0, 34, 1, 14, -1], [2, 34, 20.4, 28.6, 1], [3, 7.95, 4, 12, -1], [6, 21.75, 21, 32, 1], [4, 7.75, 42, 56, 1], [0, 13.1, 51, 56.4, -1], [2, 7.7, 62, 77, -1], [3, 21.6, 42, 56, -1], [6, 21.6, 62, 77, 1], [7, 27.3, 42, 56, 1], [5, 27.3, 66, 77, -1], [1, 34, 42, 56, 1], [4, 34, 62, 77, -1], [3, 37.2, 1.5, 5, 1], [0, 38, 43, 50, 1], [5, 38.2, 62.5, 69, -1], [1, 8, 81, 116, 1], [4, 8, 84, 112, -1], [2, 21.7, 80, 118, 1], [6, 21.75, 88, 117, -1], [7, 27.3, 80, 110, 1], [5, 13.1, 78.4, 80, 1], [0, 8, 121, 142, 1], [3, 21.7, 121, 142, -1], [2, 27.3, 121, 142, 1], [5, 34, 122, 143, -1]].map(([c, y, x0, x1, d], i) => ({ cfg: C.PRESETS[c], c, y, x0, x1, d, x: x0 + (x1 - x0) * ((i * .37 + .2) % 1), k: i % 8 }));
let clock = 0;
function light() { const t = clock % 19; return t < 8 ? 'x' : t < 11 ? '' : t < 16 ? 'y' : ''; }
function step(dt) {
  clock += dt; const go = light();
  for (const c of CARS) {
    const { dir, stops, ax } = c.lane, lo = ax === 'x' ? -7 : Y0 - 6, hi = (ax === 'x' ? X1 : Y1) + 5, span = hi - lo, front = dir > 0 ? c.p + c.len : c.p; let room = 99;
    if (go !== ax) for (const s of stops) { const d = (s - front) * dir; if (d >= -.05) room = Math.min(room, d); }
    for (const o of CARS) if (o !== c && o.lane === c.lane) { let d = dir > 0 ? o.p - front : front - (o.p + o.len); if (d < -c.len) d += span; if (d > -.4) room = Math.min(room, d - .9); }
    const b = api.blocker; if (b) { const [along, side] = ax === 'x' ? b : [b[1], b[0]], d = (along - front) * dir; if (side > c.lane.at - .2 && side < c.lane.at + 1.6 && d > -.2 && d < 6) room = Math.min(room, d - .9); }
    const want = Math.max(0, Math.min(3, room * 1.6)); c.v += Math.max(-9 * dt, Math.min(3 * dt, want - c.v)); if (room <= .02) c.v = 0; c.p += c.v * dt * dir;
    if (c.p > hi) c.p -= span; if (c.p < lo) c.p += span;
  }
  for (const w of WALK) { if (w.stop) continue; w.x += w.d * dt * .8; if (w.x > w.x1) w.d = -1; if (w.x < w.x0) w.d = 1; }
}
const edge = c => { const y = c.lane.ax === 'y', end = y ? Y1 : X1, lo = c.p - (y ? Y0 : -.4), hi = end - (c.p + c.len); return Math.max(0, Math.min(1, Math.min(lo, hi) / 1.2 + .1)); };
/* show another city: plain data as kept by Land */
const setCity = c => { city = c; X1 = XL + ZW * c.zones; };
/* pieces for js/city.js, which draws the same world on a canvas and lets the player walk in it */
const parts = { ROWS, PROPS, around, ownLamps, deck, parapet, topOf, ground, RX, RY, RV, YT, YS };
const api = { parts, blocker: null, light, get time() { return clock; }, ORDER, LOTS, SPOTS, layer, slot, step, CARS, WALK, V, edge, setCity, sites, get X1() { return X1; }, Y0, Y1 };
if (node) module.exports = api; else root.Scene = api;
})(typeof window !== 'undefined' ? window : globalThis);
