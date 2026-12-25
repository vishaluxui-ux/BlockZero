/* The live town on a canvas: the approved world from world/scene.js, with the player walking in it.
   Every drawing is turned into a picture once and then reused, so the whole town moves smoothly, also on a phone.
   City.mount(box, look); City.walk('lot3' or [x, y], then); City.hit(x, y) says what is under a point of the screen. */
(function () {
const { iso } = Room, S = Scene, Q = S.parts, NS = 'http://www.w3.org/2000/svg', PERSON = [-10, 0, 235, 285], K = .78;

/* ---- what stands where: [layer order] of { x0, y0, x1, y1, key, px, py, make } ---- */
const plain = f => Town.run(f, 0), LOT = S.LOTS.map((l, i) => ({ id: 'lot' + i, kind: l[0], x: l[1], y: l[2], w: Town.A[l[0]].w, d: Town.A[l[0]].d, h: Town.A[l[0]].h, name: Town.A[l[0]].name, group: Town.A[l[0]].group, row: l[3] }));
const thing = (x0, y0, x1, y1, make, key) => ({ x0, y0, x1, y1, make, key, px: (x0 - y0) * 70, py: (x0 + y0) * 35 });
const small = (i, r = .2) => ({ ...thing(i[0] + .5 - r, i[1] + .5 - r, i[0] + .5 + r, i[1] + .5 + r, () => plain(i[2])), px: (i[0] - i[1]) * 70, py: (i[0] + i[1]) * 35 });
const sorted = all => { const out = []; while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .05 && q.y0 < p.y1) || (q.y1 <= p.y0 + .05 && q.x0 < p.x1)))); out.push(all.splice(Math.max(0, k), 1)[0]); } return out; };
const zones = Land.cityNew().zones, plots = Land.plots(Land.cityNew()), things = [];
for (const n of S.ORDER) {
  if (/^\d[LMR]$/.test(n)) { const r = +n[0], inside = x => n[1] === (x < 17 ? 'L' : x < 59 ? 'M' : 'R');
    things.push(...sorted([...LOT.filter(l => l.row === r && inside(l.x)).map(l => thing(l.x, l.y, l.x + l.w, l.y + l.d, () => plain(Q.topOf[l.kind] || Town.A[l.kind].top || Town.A[l.kind].draw), l.kind)), ...[...Q.ROWS[r], ...(n[1] === 'R' ? Array.from({ length: zones }, (_, z) => Q.around(z, r)).flat() : [])].filter(i => inside(i[0])).map(i => small(i)), ...(n[1] === 'R' ? plots.filter(p => p.row === r).map(p => ({ ...thing(p.x, p.y, p.x + p.w, p.y + p.d, () => Land.art(p, false, false)), px: 0, py: 0, flat: 1 })) : [])]));
    if (r === 4 && n[1] !== 'R') { const i = n[1] === 'L' ? 0 : 1; things.push({ ...thing(Q.RX[i][1] - .1, Q.YS, Q.RX[i][1] + .1, S.Y1, () => plain(() => Q.parapet(i))), px: 0, py: 0 }); } }
  else if (Q.PROPS[n]) things.push(...[...Q.PROPS[n], ...Q.ownLamps(n)].sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(i => ({ ...thing(i[0], i[1], i[0] + .4, i[1] + .2, () => plain(i[2])) })));
}
const flat = things.filter(t => t.flat), decks = [0, 1].map(i => ({ px: 0, py: 0, make: () => plain(() => Q.deck(i)) })), stand = things.filter(t => !t.flat);

/* ---- where one can walk: pavements and grass are easy, roads are not, zebra crossings are ---- */
const X1 = S.X1, trees = Object.values(Q.ROWS).flat().map(i => [i[0] + .5, i[1] + .5]), OPEN = { beach: 1, ferry: 1, sailboat: 1, houseboat: 1, island: 1, lighthouse: 1 }, solid = [...LOT.filter(l => !OPEN[l.kind]).map(l => [l.x - .12, l.y - .12, l.x + l.w + .12, l.y + l.d + .12]), ...plots.filter(p => p.use).map(p => [p.x, p.y, p.x + p.w, p.y + p.d])];
const bucket = new Map(), cell = (x, y) => Math.floor(x / 4) + ',' + Math.floor(y / 4), into = (x, y, b) => { const k = cell(x, y); if (!bucket.has(k)) bucket.set(k, []); if (!bucket.get(k).includes(b)) bucket.get(k).push(b); };
const posts = 'abcde'.split('').flatMap(n => [...(Q.PROPS[n] || []), ...Q.ownLamps(n)]).filter(i => i[0] < 34 || i[0] > 41.5).map(i => [i[0], i[1] - .1, i[0] + .45, i[1] + .35]);
for (const b of [...solid, ...posts, ...trees.map(t => [t[0] - .28, t[1] - .28, t[0] + .28, t[1] + .28])]) for (let x = b[0]; x < b[2] + 4; x += 4) for (let y = b[1]; y < b[3] + 4; y += 4) into(Math.min(x, b[2]), Math.min(y, b[3]), b);
const within = (v, a) => v >= a[0] && v <= a[1], roadX = x => Q.RX.some(r => within(x, r)), roadY = y => Q.RY.some(r => within(y, r)), BRIDGE = [16.9, 18.5];
function cost(x, y) {
  if (x < 0 || x > X1 - .5 || y < S.Y0 + .6) return 0; const rx = roadX(x), ry = roadY(y);
  if (y > Q.YS - .7) return rx && y < S.Y1 - .6 ? 2 : 0; if (x > 35.2 && x < 40.1 && !ry && !(y > BRIDGE[0] && y < BRIDGE[1])) return 0;
  const l = bucket.get(cell(x, y)); if (l) for (const b of l) if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return 0;
  if (y < -.4 || y > Q.YT) return rx ? 2.4 : 1.15; if (!rx && !ry) return clear(x, y) ? 1 : 2.2; if (rx && ry) return 14;
  /* over the river there is only the edge of the road, next to the railing */
  if (ry && x > Q.RV[0] - .6 && x < Q.RV[1] + .6) return Q.RY.some(r => within(y, [r[0], r[0] + .2])) ? 1.3 : 6;
  if (ry && Q.RX.some(r => within(x, [r[0] - 1.35, r[0]]) || within(x, [r[1], r[1] + 1.45]))) return 1.1; if (rx && Q.RY.some(r => within(y, [r[0] - 1.35, r[0]]) || within(y, [r[1], r[1] + 1.45]))) return 1.1; return 6;
}
/* room to walk: a good step away from the kerb and from walls, lamp posts and trees */
function clear(x, y) {
  if (Q.RY.some(r => within(y, [r[0] - .6, r[1] + .6])) || Q.RX.some(r => within(x, [r[0] - .6, r[1] + .6]))) return false;
  for (const [a, b] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]]) { const l = bucket.get(cell(x + a, y + b)); if (l) for (const q of l) if (x > q[0] - .4 && x < q[2] + .4 && y > q[1] - .4 && y < q[3] + .4) return false; } return true;
}
const inRoad = (x, y) => y > -.4 && y < Q.YT && (roadX(x) || roadY(y));
/* a click on the road or right at the kerb leads to the pavement next to it */
function snap(p) { if (p[1] < -.4 || p[1] > Q.YT) return p; let b = p, q = 1e9; if (cost(...p) && cost(...p) <= 1.15 && !inRoad(...p)) return p; for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const x = p[0] + i * .25, y = p[1] + j * .25, d = Math.hypot(i, j); if (d < q && !inRoad(x, y) && cost(x, y) && cost(x, y) <= 1.15) { q = d; b = [x, y]; } } return b; }
let paths = null; const way2 = () => paths ||= Path.make({ x0: 0, y0: S.Y0 + .5, x1: X1 - .5, y1: S.Y1 - 1, step: .5, cost });
const lift = (x, y) => x > 35 && x < 40.3 && y > BRIDGE[0] - .1 && y < BRIDGE[1] + .1 ? Math.sin((x - 35) / 5.3 * Math.PI) * 34 : 0;
/* the front of a building is its lower left side */
const doorOf = l => way2().near(l.x + l.w / 2, l.y + l.d + (l.row === 0 ? .8 : .5));

/* ---- pictures ---- */
const probe = document.createElementNS(NS, 'svg'); probe.setAttribute('style', 'position:absolute;width:10px;height:10px;opacity:0;pointer-events:none;overflow:hidden');
const pics = new Map(), jobs = []; let running = 0, tick = 0, res = 1;
/* the same tree drawn twice differs only in its clip ids */
const same = s => s.replace(/\b([a-z])\d+\b(?=["')])/g, '$1');
function load(svg, box, k) { return new Promise((ok, no) => { const w = Math.max(1, Math.ceil(box[2] * k)), h = Math.max(1, Math.ceil(box[3] * k)), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); ok({ c, box }); }; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box.join(' ')}">${Letters.draw(svg)}</svg>`); }); }
function next() { while (running < 4 && jobs.length) { const j = jobs.shift(); running++; load(j.svg(), j.box, j.k).then(p => { j.e.pic = p; j.e.more = 0; }, () => { j.e.bad = 1; }).finally(() => { running--; next(); }); } }
/* a picture by its key; made when first asked for, and null until it is ready */
function pic(key, svg, box, k = res, soon) { let e = pics.get(key); if (!e || (e.pic && !e.more && e.k < k * .8)) { if (e) { e.more = 1; e.k = k; } else { e = { pic: null, k }; pics.set(key, e); } jobs[soon ? 'unshift' : 'push']({ e, svg, box, k }); next(); } e.used = tick; return e.pic; }
function art(t) { if (t.svg === undefined) { const s = t.make(); t.svg = s; if (!t.key) t.key = 's' + same(s); let m = measures.get(t.key); if (!m) { probe.innerHTML = s; const b = probe.getBBox(); m = b.width ? [b.x - 8, b.y - 8, b.width + 16, b.height + 16] : [0, 0, 1, 1]; measures.set(t.key, m); probe.innerHTML = ''; } t.box = m; } return pic(t.key, () => t.svg, t.box); }
const measures = new Map();
function sweep() { if (pics.size < 260) return; for (const [k, e] of pics) if (e.pic && tick - e.used > 600 && k[0] !== 'p') pics.delete(k); }
const TILE = 900; let floor = null;
const tile = (i, j) => pic(`g${i},${j}`, () => floor ||= plain(Q.ground), [i * TILE - 1, j * TILE - 1, TILE + 2, TILE + 2]);

/* ---- the player ---- */
let host, cv, cx, look, mood = 'calm', pos = doorOf(LOT.find(l => l.kind === 'cottage')), way = [], onWay = null, dir = 'SW', stride = 0, hold = '', away = false, on = false, cam = [0, 0], pan = [0, 0], scale = .85, last = 0, walked = 0, seen = null, target = null;
const person = (cfg, o, h) => pic('p' + JSON.stringify([cfg.name, cfg.expr, o, h]), () => Flat.figure(cfg, o, h), PERSON, res * K, 1), FRAMES = 8;
const mine = () => { const c = { ...look, expr: mood }, o = { dir, ...(way.length && !waits ? { walk: Math.floor(stride * FRAMES) % FRAMES / FRAMES } : {}) }; return person(c, o, hold); };
const warm = () => { for (const d of ['SE', 'SW', 'NE', 'NW']) { person({ ...look, expr: mood }, { dir: d }, ''); for (let i = 0; i < FRAMES; i++) person({ ...look, expr: mood }, { dir: d, walk: i / FRAMES }, ''); } };

/* ---- drawing ---- */
/* ---- a room seen from outside: the real town around it. The lot grows to the size of the room, and everything beyond it moves away by that much ---- */
let site = null, street = 0; const WALL = 4.4;
const grow = (v, a, n, m, g) => v <= a ? v - g : v < a + n ? a - g + (v - a) * (m + g) / n : v + m - n, still = [0, 0];
/* how far something at (x, y) moves on the picture */
const off = (x, y) => { if (!site) return still; const a = grow(x, site.x, site.w, site.W + site.ex, site.gx) - x, b = grow(y, site.y, site.d, site.D + site.ey, site.gy) - y; return [(a - b) * 70, (a + b) * 35]; };
/* how much a picture at [left, right, top] would cover the room from the front */
const over = (l, r, top) => { const c = iso(site.x + site.W, site.y + site.D), a = c[0] - site.W * 0 - site.D * 70, b = c[0] + site.W * 70, w = (r - l) * .12, x0 = l + w, x1 = r - w; if (x1 < a || x0 > b) return 0; const n = Math.max(x0, Math.min(x1, c[0])); return Math.max(0, c[1] + 40 - Math.abs(n - c[0]) / 2 - top); };
const before = t => t.x0 >= site.x + site.w - .3 && t.y1 > site.y || t.y0 >= site.y + site.d - .3 && t.x1 > site.x;
/* partly hidden behind the walls */
const cut = t => { const X = grow(t.x1, site.x, site.w, site.W + site.ex, site.gx), Y = grow(t.y1, site.y, site.d, site.D + site.ey, site.gy); return X > site.x - WALL && Y > site.y - WALL && X < site.x + site.W && Y < site.y + site.D; };
function settle() {
  for (const t of things) { const x = (t.x0 + t.x1) / 2, y = (t.y0 + t.y1) / 2; t.gone = !!site && x > site.x - .2 && x < site.x + site.w + .2 && y > site.y - .2 && y < site.y + site.d + .2; t.checked = 0; [t.ox, t.oy] = off(x, y); }
  Q.RX.forEach((r, i) => { [decks[i].ox, decks[i].oy] = off((r[0] + r[1]) / 2, 45); });
}
function open(o) {
  if (!o) { if (site) { site = null; scale = street; cam = [iso(...pos)[0], iso(...pos)[1] - 70]; settle(); } return; }
  if (!site) street = scale; const l = o.lot, id = [l.id, o.W, o.D].join(); if (site?.id !== id) {
    site = { id, x: l.x, y: l.y, w: l.w, d: l.d, W: o.W, D: o.D, ex: 1, ey: 3, gx: 3.4, gy: 3.4 };
    /* a wall hides what is less than WALL tiles behind it: houses next door move out until they are whole */
    for (const q of LOT) { if (q.id === l.id || q.w * q.d > 70) continue; const X = q.x + q.w, Y = q.y + q.d; if (X <= l.x + .3 && Y > l.y - 8 && q.y < l.y + o.D + 4) site.gx = Math.max(site.gx, X + WALL + .9 - l.x); if (Y <= l.y + .3 && X > l.x - 8 && q.x < l.x + o.W + 4) site.gy = Math.max(site.gy, Y + WALL + .9 - l.y); }
    settle(); let ex = 1, ey = 3;
    for (const t of stand) if (LOT.some(q => q.x === t.x0 && q.y === t.y0) && !t.gone && before(t) && t.x0 < l.x + l.w + 12 && t.y0 < l.y + l.d + 12) { art(t); const b = t.box, n = over(t.px + t.ox + b[0], t.px + t.ox + b[0] + b[2], t.py + t.oy + b[1]) / 70; if (t.y0 >= l.y + l.d - .3) ey = Math.max(ey, 3 + n); else ex = Math.max(ex, 1 + n); }
    site.ex = Math.min(9, ex); site.ey = Math.min(6, ey); settle();
  }
  /* the same place on the screen as the room itself */
  const [bx, by, bw] = o.box, v = o.vb, k = bw / v[2]; scale = k; Object.assign(site, { vx: (l.x - l.y) * 70 + v[0] - bx / k, vy: (l.x + l.y) * 35 + v[1] - by / k }); size();
}
/* the ground in nine parts, those next to the room stretched */
function soil(v, put) {
  const cut = (a, n, m, g) => [[-60, a, 1, -g], [a, a + n, (m + g) / n, a - g - a * (m + g) / n], [a + n, 200, 1, m - n]];
  for (const [x0, x1, a, b] of cut(site.x, site.w, site.W + site.ex, site.gx)) for (const [y0, y1, c, d] of cut(site.y, site.d, site.D + site.ey, site.gy)) {
    const m = (a + c) / 2, p = (a - c) / 4, q = a - c, X = 600 + (b - d) * 70, Y = 330 + (b + d) * 35, dx = X - m * 600 - q * 330, dy = Y - p * 600 - m * 330, C = [iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)], det = m * m - p * q, V = [[v.x, v.y], [v.x + v.w / scale, v.y], [v.x, v.y + v.h / scale], [v.x + v.w / scale, v.y + v.h / scale]].map(([e, f]) => [(m * (e - dx) - q * (f - dy)) / det, (m * (f - dy) - p * (e - dx)) / det]);
    const lim = (i, f) => f === 'max' ? Math.min(Math.max(...C.map(z => z[i])), Math.max(...V.map(z => z[i]))) : Math.max(Math.min(...C.map(z => z[i])), Math.min(...V.map(z => z[i]))), l = lim(0), r = lim(0, 'max'), t = lim(1), w = lim(1, 'max'); if (l >= r || t >= w) continue;
    cx.save(); cx.transform(m, p, q, m, dx, dy); cx.beginPath(); C.forEach((z, i) => { const g = [[0, -1.2], [2.4, 0], [0, 1.2], [-2.4, 0]][i]; cx[i ? 'lineTo' : 'moveTo'](z[0] + g[0], z[1] + g[1]); }); cx.clip();
    for (let i = Math.floor(l / TILE); i * TILE < r; i++) for (let j = Math.floor(t / TILE); j * TILE < w; j++) put(tile(i, j)); cx.restore();
  }
}
const view = () => { if (site) return { w: host.clientWidth, h: host.clientHeight, x: site.vx, y: site.vy }; const w = host.clientWidth, h = host.clientHeight, x = cam[0] + pan[0], y = cam[1] + pan[1]; return { w, h, x: x - w / 2 / scale, y: y - h / 2 / scale }; };
const inView = (v, t) => { const x = t.px + (t.ox || 0) + (t.box ? t.box[0] : 600 - (t.y1 - t.y0) * 70 - 200), y = t.py + (t.oy || 0) + (t.box ? t.box[1] : -900), w = t.box ? t.box[2] : (t.x1 - t.x0 + t.y1 - t.y0) * 70 + 500, h = t.box ? t.box[3] : 1500; return x < v.x + v.w / scale + 60 && x + w > v.x - 60 && y < v.y + v.h / scale + 60 && y + h > v.y - 60; };
const front = (b, m) => (b.x0 >= m.x1 - .12 || b.y0 >= m.y1 - .12) && !(b.x1 <= m.x0 + .12 || b.y1 <= m.y0 + .12);
let waiting = 0;
function draw() {
  tick++; const v = view(), dpr = cv.width / v.w, k = scale * dpr; waiting = 0; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#a9c9c5'; cx.fillRect(0, 0, cv.width, cv.height); cx.setTransform(k, 0, 0, k, -v.x * k, -v.y * k);
  const put = (p, x = 0, y = 0) => { if (!p) { waiting++; return; } cx.drawImage(p.c, p.box[0] + x, p.box[1] + y, p.box[2], p.box[3]); };
  if (site) soil(v, put); else for (let i = Math.floor(v.x / TILE); i * TILE < v.x + v.w / scale; i++) for (let j = Math.floor(v.y / TILE); j * TILE < v.y + v.h / scale; j++) put(tile(i, j));
  for (const t of [...decks, ...flat]) { if (t.svg === undefined || inView(v, t)) { const p = art(t); if (inView(v, t)) put(p, t.px + (t.ox || 0), t.py + (t.oy || 0)); } }
  const vis = stand.filter(t => !t.gone && inView(v, t));
  /* trees and lamps that would stand in front of the room, or be cut by its walls, are left out */
  if (site) for (let i = vis.length; i--;) { const t = vis[i]; if (!t.checked) { art(t); t.checked = 1; const b = t.box; if (b[2] < 420 && !before(t) && cut(t)) t.gone = true; if (before(t) && b[2] < 420 && over(t.px + t.ox + b[0], t.px + t.ox + b[0] + b[2], t.py + t.oy + b[1]) > 10) t.gone = true; } if (t.gone) vis.splice(i, 1); }
  /* cars and people go just before the first thing that stands in front of them */
  const movers = [], span = m => [m.x0 - m.y1 - .8, m.x1 - m.y0 + .8], meet = (a, b) => { const p = span(a), q = span(b); return p[0] < q[1] && q[0] < p[1]; }, drop = (m, f) => { const [s0, s1] = span(m), i = vis.findIndex(t => t.x0 - t.y1 < s1 && t.x1 - t.y0 > s0 && front(t, m)); movers.push({ m, f, i: i < 0 ? vis.length : i }); };
  S.CARS.forEach(c => { const y = c.lane.ax === 'y', a = c.lane.at, m = y ? { x0: a, x1: a + 1.4, y0: c.p, y1: c.p + c.len } : { x0: c.p, x1: c.p + c.len, y0: a, y1: a + 1.4 }, o = off((m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2), q = iso((m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2); q[0] += o[0]; q[1] += o[1]; if (q[0] < v.x - 300 || q[0] > v.x + v.w / scale + 300 || q[1] < v.y - 200 || q[1] > v.y + v.h / scale + 300) return;
    const b = c.lane.dir < 0, p = pic(`v${c.kind}${b}`, () => plain(() => S.V[c.kind][1](b)), [440, 60, 640, 480]); if (!p) return; drop(m, () => { cx.save(); cx.globalAlpha = S.edge(c); cx.translate(o[0], o[1]); if (y) { cx.translate((a - c.p) * 70 + 1200, (a + c.p) * 35); cx.scale(-1, 1); } else cx.translate((c.p - a) * 70, (c.p + a) * 35); put(p); cx.restore(); }); });
  S.WALK.forEach(w => { const wy = w.y + (w.oy || 0), q = iso(w.x, wy), o = off(w.x, wy); q[0] += o[0]; q[1] += o[1]; if (site && before({ x0: w.x, x1: w.x, y0: wy, y1: wy }) && over(q[0] - 60, q[0] + 60, q[1] - 200) > 20) return; if (q[0] < v.x - 100 || q[0] > v.x + v.w / scale + 100 || q[1] < v.y - 40 || q[1] > v.y + v.h / scale + 260) return; const p = person({ ...w.cfg, carry: false }, w.stop ? { dir: w.face } : { dir: w.d > 0 ? 'SE' : 'NW', walk: (Math.floor(S.now * 8) + w.k) % 8 / 8 }, ''); if (p) drop({ x0: w.x - .15, x1: w.x + .15, y0: wy - .15, y1: wy + .15 }, () => figure(p, q[0], q[1])); });
  if (target && !site) { const q = iso(...target.at), n = 1 + Math.sin(tick / 6) * .08; cx.lineWidth = 5; cx.strokeStyle = '#fff6e9'; cx.fillStyle = 'rgba(243,170,163,.55)'; cx.beginPath(); cx.ellipse(q[0], q[1], 34 * n, 17 * n, 0, 0, 7); cx.fill(); cx.stroke(); }
  if (!away && !site) { const q = iso(pos[0], pos[1], lift(...pos)); seen = mine() || seen; if (seen) drop({ x0: pos[0] - .15, x1: pos[0] + .15, y0: pos[1] - .15, y1: pos[1] + .15 }, () => figure(seen, q[0], q[1])); else waiting++; }
  /* a person behind a car is drawn before it, also when other things are drawn between them */
  for (let n = 0; n < 2; n++) for (const a of movers) for (const b of movers) if (a !== b && a.i > b.i && meet(a.m, b.m) && front(b.m, a.m)) a.i = b.i;
  vis.push(null); for (const [i, t] of vis.entries()) { let l = movers.filter(e => e.i === i); while (l.length) { const k = Math.max(0, l.findIndex(a => !l.some(b => b !== a && meet(a.m, b.m) && front(a.m, b.m)))); l.splice(k, 1)[0].f(); } if (!t) break; put(art(t), t.px + t.ox, t.py + t.oy); if (t.svg.includes('data-lamp')) lights(t); }
  /* behind a building the player still shows through a little */
  if (!away && !site && seen && covered()) { const q = iso(pos[0], pos[1], lift(...pos)); cx.globalAlpha = .4; figure(seen, q[0], q[1]); cx.globalAlpha = 1; }
  if (tick % 300 === 0) sweep(); if (!site) API.moved?.(v);
}
/* the traffic lights: above for the cars on the long street, below for the people who want to cross it */
function lights(t) {
  const q = iso(.2, .1), x = q[0] + t.px + t.ox, y = q[1] + t.py + t.oy, g = S.light() === 'x', p = phase(), walk = green(true), dot = (dy, r, c, lit) => { if (lit) { cx.globalAlpha = .35; cx.fillStyle = c; cx.beginPath(); cx.arc(x, y + dy, r * 2, 0, 7); cx.fill(); cx.globalAlpha = 1; } cx.fillStyle = lit ? c : '#6b6266'; cx.beginPath(); cx.arc(x, y + dy, r, 0, 7); cx.fill(); };
  dot(-254, 8, '#ee7a68', !g); dot(-232, 8, '#f2c36b', g && p > 7); dot(-210, 8, '#8fd49b', g && p <= 7); dot(-140, 6, '#ee7a68', !walk); dot(-126, 6, '#8fd49b', walk);
}
const covered = () => { const q = iso(...pos); return [30, 90, 150].some(z => { const l = API.pick(q[0], q[1] - z).lot; return l && (l.x > pos[0] || l.y > pos[1]) && l.x + l.w > pos[0] && l.y + l.d > pos[1]; }); };
const figure = (p, x, y) => cx.drawImage(p.c, x + (PERSON[0] - 100) * K, y + (PERSON[1] - 252) * K, PERSON[2] * K, PERSON[3] * K);
S.now = 0;
/* ---- walking safely: wait for the lights and for cars, let people pass ---- */
const SPEED = 1.5; let waits = '', since = 0, going = false;
const phase = () => S.time % 19, ways = f => { let a = pos, left = 9; for (const b of way) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = .15; t < d; t += .15) if (f(a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d, 9 - left + t) === false) return; left -= d; if (left < 0) return; a = b; } };
/* people may cross the long streets while their cars have red, and the side streets while the long ones have green */
const green = long => { const t = phase(); return long ? t > 8.6 && t < 15.6 : t > 16.6 || t < 7.6; };
const lane = (l, x, y) => { const v = l.ax === 'x' ? y : x; return v > l.at - .15 && v < l.at + 1.55; };
/* the cars that would be where the player is on the way over the road */
function traffic(safe) {
  const v = SPEED * API.pace(); let hit = false;
  for (const l of new Set(S.CARS.map(c => c.lane))) { let a = null, b = null; ways((x, y, d) => { if (!inRoad(x, y) && d > .6) return false; if (lane(l, x, y)) { a ||= [d, l.ax === 'x' ? x : y]; b = [d, l.ax === 'x' ? x : y]; } }); if (!a) continue;
    for (const c of S.CARS) if (c.lane === l) { const f = l.dir > 0 ? c.p + c.len : c.p, lo = Math.min(a[1], b[1]) - .5, hi = Math.max(a[1], b[1]) + .5, d = l.dir > 0 ? lo - f : f - hi, gone = l.dir > 0 ? c.p > hi : c.p + c.len < lo; if (!gone && !(safe && c.v < .4 && d > .1) && d < Math.max(.8, c.v * (b[0] / v + .5))) hit = true; } }
  return hit;
}
function halt(dt) {
  const b = way[0], n = Math.hypot(b[0] - pos[0], b[1] - pos[1]) || 1, u = [(b[0] - pos[0]) / n, (b[1] - pos[1]) / n], here = inRoad(...pos), wait = (why, max) => { since += dt; if (since < max) return why; return ''; };
  /* someone crosses right in front */
  if (!here && since < 3 && S.WALK.some(w => { const x = w.x - pos[0], y = w.y + (w.oy || 0) - pos[1], a = x * u[0] + y * u[1]; return a > 0 && a < .85 && a < n + .5 && Math.abs(x * u[1] - y * u[0]) < .42; })) return wait('person', 3);
  if (!here) {
    going = false; let edge = null, over = false; ways((x, y, d) => { if (d > .35 && !edge) return false; if (inRoad(x, y)) edge ||= [x, y]; else if (edge) return false; if (edge && S.CARS.some(c => lane(c.lane, x, y))) over = true; });
    if (edge && over) { const long = roadY(edge[1]), zebra = cost(...edge) === 1.1; if (zebra && !green(long)) { since = 0; return 'light'; } if (traffic(zebra)) { const w = wait('car', 9); if (w) return w; } going = true; }
  } else if (S.CARS.some(c => { const y = c.lane.ax === 'y', p = [pos[0] + u[0] * .45, pos[1] + u[1] * .45], r = y ? [c.lane.at, c.p, c.lane.at + 1.4, c.p + c.len] : [c.p, c.lane.at, c.p + c.len, c.lane.at + 1.4], inn = q => q[0] > r[0] - .2 && q[0] < r[2] + .2 && q[1] > r[1] - .2 && q[1] < r[3] + .2; return inn(p) && !inn(pos); })) return wait('car', 7);
  since = Math.max(0, since - dt); return '';
}
/* people on the pavement step aside for the player and then go back to their line */
function aside(dt) { for (const w of S.WALK) { const x = pos[0] - w.x, y = pos[1] - w.y, across = way.length && !waits && Math.abs(way[0][1] - pos[1]) > Math.abs(way[0][0] - pos[0]), near = !away && !w.stop && !across && Math.abs(x) < 1.5 && Math.abs(y) < .55, to = near ? (y > 0 ? -1 : 1) * (.62 - Math.abs(y)) : 0; w.oy = (w.oy || 0) + Math.max(-dt * .9, Math.min(dt * .9, to - (w.oy || 0))); } }
function loop(t) {
  if (!on) return; requestAnimationFrame(loop); if (t - last < (site ? 48 : 30)) return; const dt = Math.min(.1, (t - last) / 1000); last = t; const run = API.running();
  if (run) { S.now += dt; S.blocker = away || site ? null : pos; S.step(dt); }
  if (site) return draw(); aside(dt); const stop = way.length && run ? halt(dt) : ''; if (stop !== waits) { waits = stop; API.waits?.(stop); }
  if (way.length && run && !stop) {
    let left = SPEED * API.pace() * dt; stride = (stride + left * .62) % 1; walked += left;
    while (left > 0 && way.length) { const dx = way[0][0] - pos[0], dy = way[0][1] - pos[1], d = Math.hypot(dx, dy); if (d > .01) dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'SE' : 'NW') : (dy > 0 ? 'SW' : 'NE'); if (d <= left) { pos = way.shift(); left -= d; } else { pos = [pos[0] + dx / d * left, pos[1] + dy / d * left]; left = 0; } }
    if (walked > 24) { walked = 0; API.strolled?.(); } if (!way.length) { target = null; const f = onWay; onWay = null; f?.(); }
  }
  const p = iso(...pos), e = Math.min(1, dt * 7); cam[0] += (p[0] - cam[0]) * e; cam[1] += (p[1] - 70 - cam[1]) * e; if (way.length) { pan[0] *= 1 - e * .5; pan[1] *= 1 - e * .5; } draw();
}
/* how fine the pictures are drawn follows the zoom; coarser ones stay until the finer ones are ready */
function sharp() { res = Math.min(2, Math.max(.6, scale * Math.min(2, devicePixelRatio || 1))); }
let later = 0;
function size() { if (!host) return; const w = host.clientWidth, h = host.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (w <= 700 && !size.set) { if (site) street = .65; else scale = .65; } size.set = 1; clearTimeout(later); if (on) later = setTimeout(sharp, 250); else sharp(); const W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (on) draw(); }
const lotAt = id => LOT.find(l => l.id === id);
/* the named places: every lot, and every neighbour out for a walk */
function spot(key) { if (Array.isArray(key)) return { at: key }; if (key.startsWith('who')) { const w = S.WALK[+key.slice(3)]; return { at: [w.x + .9, w.y - .3], dir: 'NW', who: w }; } const l = lotAt(key); return { at: doorOf(l), dir: 'NE' }; }
function walk(to, then) {
  const u = spot(to); away = false; since = 0; API.free(); if (Array.isArray(to)) u.at = snap(to); if (u.who) { u.who.stop = 1; u.who.face = 'SE'; } const r = way2().route(pos, u.at); target = r.length ? { at: r[r.length - 1] } : null; pan = [pan[0], pan[1]];
  onWay = () => { if (u.dir) dir = u.dir; then?.(); }; way = r; if (!r.length) { const f = onWay; onWay = null; f(); } return r;
}
const px = (x, y, z = 0) => { const q = iso(x, y, z), v = view(); return [(q[0] - v.x) * scale, (q[1] - v.y) * scale]; }, tile2 = (sx, sy, z = 0) => { const v = view(), a = (sx / scale + v.x - 600) / 70, b = (sy / scale + v.y + z - 330) / 35; return [(a + b) / 2, (b - a) / 2]; };
/* how high up a click still counts: open places are low, whatever trees they have */
const tall = l => l.kind === 'lighthouse' ? l.h : l.group === 'Nature' ? (l.kind === 'mountain' ? l.h * .5 : 20) : l.h * .92;
const front2 = LOT.filter(l => !['beach', 'river', 'sea', 'ocean'].includes(l.kind)).sort((a, b) => b.x + b.w + b.y + b.d - a.x - a.w - a.y - a.d);
const API = {
  LOT, lot: lotAt, hold(h) { hold = h || ''; }, set() {}, isOn: () => false, turn(d) { dir = d; }, pose(n) { away = n === 'away'; }, guest() {}, mood(m) { if (m !== mood) { mood = m; if (on) warm(); } }, look(c) { look = c; }, pace: () => 1, running: () => true, moved: null, strolled: null, waits: null, inRoad, walk, px, tile: tile2, busy: () => way.length > 0,
  get pos() { return pos; }, get cam() { return cam; }, get scale() { return scale; }, stop() { if (waits) { waits = ''; API.waits?.(''); } way = []; onWay = null; target = null; }, free() { for (const w of S.WALK) w.stop = 0; }, who: i => S.WALK[i], head: () => px(pos[0], pos[1], 205 + lift(...pos)),
  /* where to put the player: a lot, a point, or part of the way to it */
  place(to) { API.stop(); API.free(); away = false; hold = ''; const u = spot(to); pos = way2().near(...u.at); dir = 'SW'; const p = iso(...pos); cam = [p[0], p[1] - 70]; pan = [0, 0]; },
  near(to, n) { return snap(API.back(to, n)); }, back(to, n) { const r = way2().route(pos, spot(to).at), l = [pos, ...r]; let left = n; for (let i = l.length - 1; i > 0; i--) { const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d >= left) { const t = left / d; return [l[i][0] + (l[i - 1][0] - l[i][0]) * t, l[i][1] + (l[i - 1][1] - l[i][1]) * t]; } left -= d; } return pos; },
  length: to => { const r = [pos, ...way2().route(pos, spot(to).at)]; return r.reduce((s, p, i) => i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0, 0); },
  mount(el, cfg) { host = el; look = cfg; cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The town. Click a place to walk there.'); cx = cv.getContext('2d'); el.prepend(cv); document.body.append(probe); },
  /* the room of a lot is on the screen: { lot, W, D, vb, box }; null shows the town itself */ around: open, /* into another element */ move(el) { if (cv.parentNode !== el) el.prepend(cv); host = el; },
  size, drag(dx, dy) { pan = [Math.max(-2600, Math.min(2600, pan[0] - dx / scale)), Math.max(-1600, Math.min(1600, pan[1] - dy / scale))]; }, zoom(f, min = .28) { scale = Math.max(min, Math.min(1.8, scale * f)); size.set = 1; clearTimeout(later); later = setTimeout(sharp, 250); },
  start() { if (on) return; on = true; size(); warm(); last = performance.now(); draw(); requestAnimationFrame(loop); }, halt() { on = false; },
  /* wait until everything in view has its picture */
  ready(ms = 5000) { const t0 = performance.now(); return new Promise(ok => { const f = () => { if (!waiting && !jobs.length && !running || performance.now() - t0 > ms) ok(); else setTimeout(f, 60); }; setTimeout(f, 80); }); },
  /* what is under a point: a person, a place (also when its wall or roof is clicked) or the ground */
  hit(sx, sy) {
    const near = S.WALK.map((w, i) => { const q = px(w.x, w.y); return [i, Math.abs(sx - q[0]) < 45 * scale && sy < q[1] + 8 && sy > q[1] - 200 * scale, w.x + w.y]; }).filter(q => q[1]).sort((a, b) => b[2] - a[2])[0], v = view(), h = API.pick(sx / scale + v.x, sy / scale + v.y), l = h.lot;
    return near && !(l && l.x + l.w + l.y + l.d > near[2] + 3) ? { who: near[0] } : h;
  },
  /* the same for a point of the drawing, as the map needs it */
  pick(X, Y) {
    const at = z => { const a = (X - 600) / 70, b = (Y + z - 330) / 35; return [(a + b) / 2, (b - a) / 2]; }, l = front2.find(l => { for (let z = 0; z <= tall(l); z += 20) { const [i, j] = at(z); if (i >= l.x && i <= l.x + l.w && j >= l.y && j <= l.y + l.d) return true; } });
    return l ? { lot: l, at: at(0) } : { at: at(0) };
  }
};
settle();
window.City = API;
})();
