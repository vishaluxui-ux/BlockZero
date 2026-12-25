/* The BlockZero town: where each asset stands, which layer it is drawn in, and the traffic and people moving between layers. */
(function (root) {
const node = typeof module !== 'undefined', T = node ? require('./town.js') : root.Town, C = node ? require('./chibi.js') : root.Chibi, { iso, L } = node ? require('./room.js') : root.Room;
const { place, art: a } = T, X1 = 34.4, Y1 = 34.8, RX = [15.2, 19.2], RY = [[8.4, 12.4], [22.4, 26.4]];
const LOTS = [
  ['office', 1, 1.6, 1], ['theatre', 7.4, .6, 1], ['factory', 21, 1.6, 1], ['flats', 29.7, 1.6, 1],
  ['park', .4, 13.6, 2], ['coffee', 9.2, 16.6, 2], ['bakery', 21.2, 16.6, 2], ['toys', 28.4, 16.6, 2],
  ['grocery', .8, 28, 3], ['clinic', 8.6, 29, 3], ['florist', 21.2, 28, 3], ['cottage', 29.4, 28.6, 3]
];
const lot = (id, night) => { const l = LOTS.find(q => q[0] === id); return place(l[1], l[2], T.asset(id, { night })); };
const tree = (k, x, y) => [x, y, () => a.blob(.5, .5, 40) + a.g(.5, .5, 0, T.T[k])];
/* small things: [x, y, draw]; x, y is the tile corner */
const ROWS = {
  1: [tree('poplar', .1, .3), tree('oak', 13.6, 5), tree('poplar', 13.6, 1.4), tree('blossom', 19.5, 5.2), tree('poplar', 19.5, 1.6), tree('pine', 28.2, 2), tree('pine', 28.3, .6), tree('maple', 33.6, 5)],
  2: [tree('oak', 9.4, 14.6), tree('maple', 11.4, 14.8), tree('blossom', 13.5, 15.4), tree('oak', 13.6, 18.8), tree('maple', 19.5, 19), tree('blossom', 19.5, 15), tree('pine', 22, 14.5), tree('oak', 24.6, 14.6), tree('maple', 26.7, 18), tree('pine', 27, 14.6), tree('blossom', 30, 14.6), tree('oak', 33.5, 18.6)],
  3: [tree('blossom', 13.6, 28.6), tree('oak', 13.6, 31.8), tree('oak', 19.5, 28.8), tree('blossom', 19.5, 32), tree('maple', 28, 28.4), tree('oak', 27.9, 31.4)]
};
const at = (x, y, f) => [x, y, f], one = f => () => f(.2, .1);
const PROPS = {
  a: [at(.6, 8, one(a.lamp)), at(3, 7.9, one(a.post)), at(6.6, 8, one(a.lamp)), at(12.6, 8, one(a.lamp)), at(14.7, 7.9, one(a.signal)), at(20, 8, one(a.lamp)), at(23, 7.95, () => a.bike(.6, .1)), at(27, 8, one(a.lamp)), at(29, 7.9, one(a.bin)), at(33.4, 8, one(a.lamp))],
  b: [at(2, 12.5, one(a.lamp)), at(8.3, 12.5, one(a.lamp)), at(10.6, 12.5, one(a.bin)), at(19.5, 12.6, one(a.signal)), at(24, 12.5, one(a.lamp)), at(28.4, 12.5, one(a.hydrant)), at(31, 12.5, one(a.lamp))],
  c: [at(2.4, 22, one(a.lamp)), at(6, 21.7, one(a.bin)), at(9, 22, one(a.lamp)), at(14.7, 21.9, one(a.signal)), at(20.4, 22, one(a.lamp)), at(23, 21.9, one(a.post)), at(27, 22, one(a.lamp)), at(33.4, 22, one(a.lamp))],
  d: [at(1, 26.5, one(a.lamp)), at(3.4, 26.5, () => a.busStop()), at(10.6, 26.5, one(a.lamp)), at(19.5, 26.6, one(a.signal)), at(22.5, 26.5, one(a.lamp)), at(26, 26.5, one(a.hydrant)), at(30, 26.5, one(a.lamp))],
  e: [at(.5, 34.3, one(a.lamp)), at(8, 34.25, one(a.lamp)), at(14.5, 34.3, one(a.lamp)), at(20.2, 34.3, one(a.lamp)), at(28, 34.3, one(a.lamp))]
};
function ground() {
  const { pave, dash, zebra, kerb, flat, FT, ROAD, box } = a, blocks = []; let s = '';
  const xs = [[-.4, RX[0]], [RX[1], X1]], ys = [[-.4, RY[0][0]], [RY[0][1], RY[1][0]], [RY[1][1], Y1]];
  for (const x of xs) for (const y of ys) blocks.push([x[0], y[0], x[1], y[1]]);
  s += blocks.map(b => pave(...b)).join('');
  /* lawns behind the shops */
  s += [[9, 13.9, 14, 16.3], [20.6, 13.9, 34.2, 16.3], [27.6, .2, 29.4, 6.4], [27.5, 28, 29, 33]].map(b => flat(FT(...b), '#b7cb97')).join('');
  for (const [y0, y1] of RY) { const m = (y0 + y1) / 2; s += dash(-.4, m, RX[0] - 1.6, m) + dash(RX[1] + 1.6, m, X1, m) + zebra(RX[0] - 1.3, y0, 'x', 4) + zebra(RX[1] + .1, y0, 'x', 4) + zebra(RX[0], y0 - 1.3, 'y', 4) + zebra(RX[0], y1 + .1, 'y', 4); }
  const mx = (RX[0] + RX[1]) / 2; for (const [p, q] of [[-.4, 6.8], [14, 20.8], [28, Y1]]) s += dash(mx, p, mx, q);
  const art = box(-.4, -.4, -44, X1 + .4, Y1 + .4, 44, '#cdbfb8', { t: ROAD, ti: s });
  return art + blocks.map(b => kerb(L([b[0], b[1], 0], [b[2], b[1], 0], [b[2], b[3], 0], [b[0], b[3], 0], [b[0], b[1], 0]))).join('');
}
const items = l => [...l].sort((p, q) => p[0] + p[1] - q[0] - q[1]).map(i => place(i[0], i[1], i[2]())).join('');
const row = (n, side, night) => {
  const inside = x => side === 'L' ? x < 17 : x >= 17;
  const all = [...LOTS.filter(l => l[3] === n && inside(l[1])).map(l => ({ x0: l[1], x1: l[1] + T.A[l[0]].w, y0: l[2], y1: l[2] + T.A[l[0]].d, s: () => lot(l[0], night) })), ...ROWS[n].filter(i => inside(i[0])).map(i => ({ x0: i[0], x1: i[0] + 1, y0: i[1], y1: i[1] + 1, s: () => T.run(() => place(i[0], i[1], i[2]()), night) }))];
  /* draw a thing only once nothing left still stands behind it */
  let out = ''; while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .05 && q.y0 < p.y1) || (q.y1 <= p.y0 + .05 && q.x0 < p.x1)))); if (k < 0) k = 0; out += all.splice(k, 1)[0].s(); } return out;
};
/* static layers in drawing order; the odd names are slots that movers are dropped into */
const ORDER = ['ground', '1L', 'c1', '1R', 'w1', 'a', 'v1', 'b', 'w2', '2L', 'c2', '2R', 'w3', 'c', 'v2', 'd', 'w4', '3L', 'c3', '3R', 'w5', 'e'];
function layer(name, night) { if (name === 'ground') return T.run(ground, night); if (/^\d[LR]$/.test(name)) return row(+name[0], name[1], night); if (PROPS[name]) return T.run(() => items(PROPS[name]), night); return ''; }
const slot = y => y < 6.9 ? 'c1' : y < 8.2 ? 'w1' : y < 12.45 ? 'v1' : y < 13.7 ? 'w2' : y < 20.9 ? 'c2' : y < 22.2 ? 'w3' : y < 26.45 ? 'v2' : y < 27.9 ? 'w4' : y < 33.3 ? 'c3' : 'w5';

/* ---- traffic: keeps left, stops at red and behind the car in front ---- */
const LANES = [
  { ax: 'x', dir: 1, at: 8.8, stops: [13.6] }, { ax: 'x', dir: -1, at: 10.75, stops: [20.8] }, { ax: 'x', dir: 1, at: 22.8, stops: [13.6] }, { ax: 'x', dir: -1, at: 24.75, stops: [20.8] },
  { ax: 'y', dir: 1, at: 17.55, stops: [6.8, 20.8] }, { ax: 'y', dir: -1, at: 15.55, stops: [14, 28] }
];
const V = { red: [2.95, b => a.car('#c26f62', b)], taxi: [2.95, b => a.car('#eec27e', b, 1)], green: [2.95, b => a.car('#a9b98a', b)], pink: [2.95, b => a.car('#e0a3a8', b)], cream: [2.95, b => a.car('#ead9bf', b)], blue: [2.95, b => a.car('#7fa3bf', b)], van: [3.45, b => a.van('#7fa3bf', b)], van2: [3.45, b => a.van('#7f9b7c', b)], bus: [5.3, b => a.bus('#eec27e', b)] };
const CARS = [['red', 0, 3], ['van', 0, 24], ['taxi', 1, 28], ['green', 1, 6], ['bus', 2, 2], ['pink', 2, 25], ['cream', 3, 30], ['van2', 3, 9], ['blue', 4, 2], ['green', 4, 17], ['red', 5, 31], ['cream', 5, 12]].map(([k, l, p]) => ({ kind: k, lane: LANES[l], p, len: V[k][0], v: 0 }));
const WALK = [[0, 7.7, .4, 14, 1], [1, 7.75, 20.2, 33.6, -1], [2, 13.1, 1, 14, -1], [3, 13.1, 20.4, 33, 1], [4, 21.45, 1, 14, 1], [5, 21.55, 20.2, 33.8, -1], [6, 27.3, 8, 14.2, 1], [7, 27.3, 20.4, 33, -1], [0, 34, 1, 14, -1], [2, 34, 20.4, 28.6, 1], [3, 7.95, 4, 12, -1], [6, 21.75, 21, 32, 1]].map(([c, y, x0, x1, d], i) => ({ cfg: C.PRESETS[c], c, y, x0, x1, d, x: x0 + (x1 - x0) * ((i * .37 + .2) % 1), k: i % 8 }));
let clock = 0;
function light() { const t = clock % 19; return t < 8 ? 'x' : t < 11 ? '' : t < 16 ? 'y' : ''; }
function step(dt) {
  clock += dt; const go = light();
  for (const c of CARS) {
    const { dir, stops, ax } = c.lane, front = dir > 0 ? c.p + c.len : c.p; let room = 99;
    if (go !== ax) for (const s of stops) { const d = (s - front) * dir; if (d >= -.05) room = Math.min(room, d); }
    for (const o of CARS) if (o !== c && o.lane === c.lane) { let d = dir > 0 ? o.p - front : front - (o.p + o.len); if (d < -c.len) d += 46; if (d > -.4) room = Math.min(room, d - .9); }
    const want = Math.max(0, Math.min(3, room * 1.6)); c.v += Math.max(-9 * dt, Math.min(3 * dt, want - c.v)); if (room <= .02) c.v = 0; c.p += c.v * dt * dir;
    if (c.p > 39) c.p -= 46; if (c.p < -7) c.p += 46;
  }
  for (const w of WALK) { w.x += w.d * dt * .8; if (w.x > w.x1) w.d = -1; if (w.x < w.x0) w.d = 1; }
}
const edge = c => { const end = c.lane.ax === 'x' ? X1 : Y1, lo = c.p + .4, hi = end - (c.p + c.len); return Math.max(0, Math.min(1, Math.min(lo, hi) / 1.2 + .1)); };
const api = { light, ORDER, LOTS, layer, slot, step, CARS, WALK, V, edge, X1, Y1 };
if (node) module.exports = api; else root.Scene = api;
})(typeof window !== 'undefined' ? window : globalThis);
