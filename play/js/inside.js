/* The insides of the town's places, with the player in them. The rooms are the ones from world/places.js;
   this file adds walking, sitting down on every seat, and what each thing is for.
   Inside.open('coffee') shows a room; Inside.walk('counter' or [x, y], then); Inside.at(x, y, z) is a place in percent. */
(function () {
const { iso } = Room, I = Interiors, { shell, draw: item, size } = I.parts, A = Home.A, NS = 'http://www.w3.org/2000/svg', group = s => { const g = document.createElementNS(NS, 'g'); g.innerHTML = s; return g; };
/* seats: height of the seat, how far back the sitter is */
const SEAT = { 'sofa-2': [46, .52], 'sofa-3': [46, .52], armchair: [46, .52], 'waiting-chairs': [46, .42], 'garden-bench': [44, .38], 'cinema-seat': [46, .45], 'chair-office': [50, .4], 'garden-swings': [40, .45], 'garden-picnic': [2, .5] };
/* things in each room: on = the items that are clicked, at = where to stand, act = what starts at once, menu = the list that opens (both in app.js) */
/* down the slide, again and again */
const SLIDE = { ride: t => { const k = Math.min(1, (t % 2.6) / 1.5); return [[4.35 + 1.45 * k, .85], 116 - 98 * k]; }, sort: [6.1, 1.4], dir: 'SE' };
const PLACE = {
  coffee: { counter: { on: ['case-cake', 'counter-wood', 'counter', 'counter-drawers'], at: [1.9, 3.4], dir: 'NE', pin: [2.4, 2.4, 185], icon: 'coffee', name: 'Order', menu: 'cafe' } },
  bakery: { counter: { on: ['case-bread', 'case-cake', 'counter-wood', 'bread-rack'], at: [3.4, 4], dir: 'NE', pin: [3.4, 3, 190], icon: 'cake', name: 'Order', menu: 'bakery' } },
  florist: { counter: { on: ['counter-wood', 'flower-buckets'], at: [4.95, 4.3], dir: 'NE', pin: [4.8, 3.3, 170], icon: 'garden', name: 'Buy flowers', menu: 'florist' }, wrap: { on: ['wrap-table'], at: [2.8, 4.4], dir: 'NE', pin: [2.8, 3.4, 150], icon: 'gift', name: 'Make a bouquet', act: 'arrange' }, smell: { on: ['flower-stand'], at: [1.3, 1.6], dir: 'NE', pin: [1.3, .6, 190], icon: 'happy', name: 'Smell the flowers', act: 'smell' } },
  garden: { pond: { on: ['garden-pond'], at: [2, 3.75], dir: 'NE', pin: [1.9, 2.2, 70], icon: 'juice', name: 'Feed the duck', act: 'feed' }, fountain: { on: ['garden-fountain'], at: [5.9, 5.1], dir: 'NW', pin: [4.7, 4.2, 200], icon: 'coin', name: 'Make a wish', act: 'wish' }, slide: { on: ['garden-slide'], at: [5.3, 1.6], dir: 'NE', pose: SLIDE, pin: [4.9, .8, 170], icon: 'fun', name: 'Slide', act: 'slide' }, beds: { on: ['garden-bed'], at: [7.4, 4.85], dir: 'SW', pin: [7.4, 5.4, 80], icon: 'garden', name: 'Water the flowers', act: 'flowers' } },
  theatre: { sweets: { on: ['case-sweets', 'popcorn'], at: [1.3, 7.9], dir: 'NW', pin: [.5, 7.7, 170], icon: 'film', name: 'Popcorn', act: 'popcorn' } },
  grocery: { counter: { on: ['checkout'], at: [5.9, 7.1], dir: 'NE', pin: [5.9, 6.2, 160], icon: 'bag', name: 'Buy groceries', act: 'groceries' }, fruit: { on: ['veg-stand'], at: [6.2, 1.7], dir: 'NE', pin: [6.2, .6, 170], icon: 'apple', name: 'Fresh apple', act: 'fruit' } },
  toys: { trains: { on: ['train-table'], at: [3.6, 4.35], dir: 'NE', pin: [3.6, 3.2, 130], icon: 'fun', name: 'Play with the trains', act: 'trains' }, teddy: { on: ['teddy'], at: [6.1, 1.6], dir: 'NE', pin: [6.1, .7, 200], icon: 'gift', name: 'Hug the teddy', act: 'teddy' } },
  office: { shift: { on: ['desk-office', 'desk'], seat: 'chair-office', nth: 2, pin: [6.6, 1.9, 170], icon: 'work', name: 'Your desk', act: 'shift' }, water: { on: ['water-cooler'], at: [6.15, .95], dir: 'NE', pin: [6.15, .4, 190], icon: 'juice', name: 'Drink water', act: 'water' } },
  hospital: { counter: { on: ['desk-hospital', 'scanner'], at: [7.1, 6.5], dir: 'NE', pin: [6.9, 5.4, 175], icon: 'heart', name: 'Check-up', act: 'checkup' }, water: { on: ['water-cooler'], at: [9.2, 1.6], dir: 'NE', pin: [9.5, 1, 190], icon: 'juice', name: 'Drink water', act: 'water' } },
  clinic: { counter: { on: ['desk', 'hospital-bed'], at: [4.7, 3.7], dir: 'NE', pin: [4, 2.9, 150], icon: 'heart', name: 'Check-up', act: 'checkup' } },
  police: { counter: { on: ['desk-police'], at: [5.7, 6], dir: 'NE', pin: [5.3, 5.1, 175], icon: 'heart', name: 'Ask about a lost cat', act: 'lostcat' }, water: { on: ['water-cooler'], at: [.9, 3.1], dir: 'NW', pin: [.4, 3.1, 190], icon: 'juice', name: 'Drink water', act: 'water' } },
  factory: { line: { on: ['conveyor', 'control-panel'], at: [5.6, 4.5], dir: 'NE', pin: [5, 3.4, 140], icon: 'work', name: 'Help on the line', act: 'line' } }
};
let id = '', R, W, D, svg, layer, boxes = [], me, extra, USE = {}, grid, look, pos = [1, 1], way = [], onWay = null, dir = 'NE', step = 0, mood = 'calm', pose = '', hold = '', raf = 0, last = 0, folk = {}, vb = [0, 0, 1, 1];
const sorted = all => { const out = []; all = [...all].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0); while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .1 && q.y0 < p.y1) || (q.y1 <= p.y0 + .1 && q.x0 < p.x1)))); out.push(all.splice(Math.max(0, k), 1)[0]); } return out; };
/* a seat becomes: where to stand before it, which way the sitter looks, and where they are drawn */
function seat(i, k) {
  const [t, x, y, o] = i, [w, d] = size(i), s = SEAT[t]; if (t === 'dining-round') return { at: [x + .3, y - .9], pose: { at: [x + .59, y - .2], sort: [x + .59, y - .13], dir: 'SW', z: 50, over: { at: [x + .61, y + .37, 74], sort: [x + .6, y + 1.35] } } };
  if (o.flip) return { at: [x + w + .35, y + d / 2], pose: { at: [x + s[1] + .1, y + d / 2], sort: [x + w + .12, y + d / 2], dir: 'SE', z: s[0] } };
  if (o.back) return { at: [x + w / 2, y - .35], pose: { at: [x + w / 2, y + s[1]], sort: [x + w / 2, y - .08], dir: 'NE', z: s[0] } };
  return { at: [x + w / 2, y + d + .35], pose: { at: [x + w / 2, y + s[1] + .1], sort: [x + w / 2, y + d + .12], dir: 'SW', z: s[0] } };
}
const NAMES = { 'dining-round': 'Sit at the table', 'garden-bench': 'Sit on the bench', 'cinema-seat': 'Watch the film', 'garden-swings': 'Swing', 'garden-picnic': 'Have a picnic', 'waiting-chairs': 'Sit down', 'chair-office': 'Sit down', armchair: 'Sit down', 'sofa-2': 'Sit down' }, ACTS = { 'cinema-seat': 'film', 'garden-swings': 'swing', 'garden-picnic': 'picnic' }, ICONS = { 'dining-round': 'comfort', 'garden-bench': 'bench', 'cinema-seat': 'film', 'garden-swings': 'fun', 'garden-picnic': 'sandwich' };
function open(room, cfg) {
  id = room; R = I.ROOMS[id]; W = R.w; D = R.d; look = cfg; USE = {}; pose = hold = ''; way = []; onWay = null; vb = I.bounds(id);
  const all = R.items.map((i, n) => ({ i, n })), kind = i => i[3].air ? 3 : A[i[0]]?.wall ? 0 : A[i[0]]?.flat ? 1 : 2, tagged = q => `<g data-n="${q.n}">${item(q.i, 0)}</g>`;
  svg.setAttribute('viewBox', vb.join(' ')); svg.setAttribute('aria-label', R.name); svg.innerHTML = Town.run(() => shell(W, D, R.shell), 0) + [0, 1].map(k => all.filter(q => kind(q.i) === k).map(tagged).join('')).join(''); layer = document.createElementNS(NS, 'g'); svg.append(layer);
  boxes = sorted(all.filter(q => kind(q.i) === 2).map(q => { const [w, d] = size(q.i); return { x0: q.i[1], y0: q.i[2], x1: q.i[1] + w, y1: q.i[2] + d, q }; })); for (const b of boxes) { b.el = group(tagged(b.q)); layer.append(b.el); } svg.append(group(all.filter(q => kind(q.i) === 3).map(tagged).join('')));
  /* furniture blocks the way; people and the arch over the path do not */
  const solid = boxes.filter(b => !['person', 'garden-arch', 'garden-lamp', 'garden-picnic', 'rope'].includes(b.q.i[0])).map(b => [b.x0 - .14, b.y0 - .14, b.x1 + .14, b.y1 + .14]);
  grid = Path.make({ x0: 0, y0: 0, x1: W, y1: D, step: .25, cost: (x, y) => x > .2 && y > .2 && x < W - .15 && y < D - .1 && !solid.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]) ? 1 : 0 });
  const mark = (n, key) => { for (const g of svg.querySelectorAll(`[data-n="${n}"]`)) { g.dataset.use = key; g.classList.add('use'); } }, seats = {}; folk = {};
  for (const q of all) { const t = q.i[0]; if (t === 'person') { const k = 'who' + q.n; folk[k] = q.i[3].p; USE[k] = { who: q.i[3].p, at: [q.i[1] - .15, q.i[2] + .95], dir: 'NE' }; mark(q.n, k); continue; } if (t !== 'dining-round' && !SEAT[t]) continue; const k = 'seat' + q.n; USE[k] = { ...seat(q.i, q.n), type: t, name: NAMES[t], icon: ICONS[t] || 'comfort', act: ACTS[t] || 'rest' }; (seats[t] ||= []).push(k); mark(q.n, k); if (t === 'dining-round') for (const c of all) if (c.i[0] === 'chair-dining' && Math.abs(c.i[1] - q.i[1] - .3) < .2 && Math.abs(c.i[2] - q.i[2]) < 1.5) mark(c.n, k); }
  for (const t in seats) { const k = seats[t][t === 'cinema-seat' ? 10 : 0], u = USE[k], p = u.pose.at; if (t !== 'chair-office') u.pin = [p[0], p[1], t === 'garden-picnic' ? 60 : 150]; }
  for (const k in PLACE[id]) { const u = USE[k] = { ...PLACE[id][k] }; if (u.seat) Object.assign(u, { at: USE[seats[u.seat][u.nth]].at, pose: USE[seats[u.seat][u.nth]].pose }); for (const q of all) if (u.on.includes(q.i[0])) mark(q.n, k); }
  const door = grid.near(id === 'garden' ? 4.7 : W * .55, D - .3); USE.door = { at: door, dir: 'SW', pin: [door[0], D + .1, 30], icon: 'street', name: 'Go outside' }; pos = [...door]; dir = 'NE'; draw();
}
/* a seat by its key, or the nearest free one of a kind: "table" for a dining table, "seat" for a cinema seat */
const find = k => USE[k] || USE[Object.keys(USE).find(q => USE[q].pin && USE[q].type === ({ table: 'dining-round', cinema: 'cinema-seat' })[k])];
function place(el, [x, y]) { const s = x - y; let before = null; for (const b of boxes) { if (s + .9 < b.x0 - b.y1 || s - .9 > b.x1 - b.y0) continue; if ((b.x0 >= x + .06 || b.y0 >= y + .06) && !(b.x1 <= x - .06 || b.y1 <= y - .06)) { before = b.el; break; } } if (before) { if (el.nextSibling !== before) layer.insertBefore(el, before); } else if (layer.lastChild !== el) layer.append(el); }
function draw() {
  if (!id) return; const c = { ...look, expr: mood }, u = pose && pose !== 'away' && find(pose), P = u && u.pose; if (P?.ride) [P.at, P.z] = P.ride(performance.now() / 1000); me.innerHTML = pose === 'away' ? '' : P ? Flat.sit(c, P.dir, P.z, hold) : Flat.body(c, { dir, ...(way.length ? { walk: step } : {}) }, hold);
  const p = iso(...(P ? P.at : pos)); me.setAttribute('transform', `translate(${p[0]} ${p[1]})`); if (!me.parentNode) layer.append(me); place(me, P ? P.sort : pos); const o = P?.over && Flat.dish(hold);
  if (o) { const q = iso(...P.over.at); extra.innerHTML = o; extra.setAttribute('transform', `translate(${q[0]} ${q[1]})`); if (!extra.parentNode) layer.append(extra); place(extra, P.over.sort); } else extra.remove(); API.moved?.();
}
setInterval(() => { if (id && pose && find(pose)?.pose?.ride && svg.getClientRects().length) draw(); }, 66);
function move(t) {
  if (!way.length) { raf = 0; return; } if (t - last > 66) { let left = 2.1 * Math.min(.2, (t - last) / 1000) * Flat.pace(); last = t; step = (step + left * .62) % 1;
    while (left > 0 && way.length) { const dx = way[0][0] - pos[0], dy = way[0][1] - pos[1], d = Math.hypot(dx, dy); if (d > .01) dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'SE' : 'NW') : (dy > 0 ? 'SW' : 'NE'); if (d <= left) { pos = [...way.shift()]; left -= d; } else { pos = [pos[0] + dx / d * left, pos[1] + dy / d * left]; left = 0; } }
    if (!way.length) { const f = onWay; onWay = null; draw(); raf = 0; f?.(); return; } draw(); } raf = requestAnimationFrame(move);
}
function walk(to, then) { const u = Array.isArray(to) ? null : find(to), at = u ? u.at : to; pose = ''; onWay = () => { if (u?.dir) dir = u.dir; draw(); then?.(); }; way = grid.route(pos, at); if (!way.length) { const f = onWay; onWay = null; return f(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(move); } }
const API = {
  open, walk, find, mount(el) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('role', 'img'); me = document.createElementNS(NS, 'g'); me.setAttribute('pointer-events', 'none'); extra = document.createElementNS(NS, 'g'); el.prepend(svg); }, set() {}, isOn: () => false, guest() {}, moved: null,
  hold(h) { if (hold !== (h || '')) { hold = h || ''; draw(); } }, turn(d) { dir = d; draw(); }, pose(n) { pose = n || ''; draw(); }, mood(m) { if (m !== mood) { mood = m; draw(); } }, stop() { way = []; onWay = null; }, busy: () => way.length > 0,
  at(x, y, z = 0) { const p = iso(x, y, z); return [(p[0] - vb[0]) / vb[2] * 100, (p[1] - vb[1]) / vb[3] * 100]; }, floor(px, py) { const a = (px / 100 * vb[2] + vb[0] - 600) / 70, b = (py / 100 * vb[3] + vb[1] - 330) / 35; return [(a + b) / 2, (b - a) / 2]; }, head() { const u = pose && find(pose), q = u?.pose ? u.pose.at : pos; return API.at(q[0], q[1], u?.pose ? 150 + u.pose.z * .8 : 200); },
  get USE() { return USE; }, get ar() { return vb[2] / vb[3]; }, get id() { return id; }, get box() { return vb; }, get name() { return R?.name; }, size: () => [W, D], has: r => !!PLACE[r], PLACE
};
window.Inside = API;
})();
