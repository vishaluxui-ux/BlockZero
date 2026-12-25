/* The player's flat: a one-floor home made with the home builder's parts, and what can be done with each thing in it.
   Flat.mount(el) draws it; Flat.walk(x, y) finds a way round the furniture; Flat.pose(name) puts the character to bed, in the shower and so on.
   The home is the same plain data that the home builder saves (see world/house.js), so a player's own house can go here later. */
(function () {
const { iso } = Room, { form, line, dot, INK, dk } = Chibi.lib, A = Home.A, H = House, { parts } = H, K = .78;

/* a guitar on a stand; Flat also draws it in the player's hands */
const guitarArt = (stand = true) => (stand ? line('M-26 2L-10 -46M26 2L10 -46M-20 -18H20', INK, 7) + line('M-26 2L-10 -46M26 2L10 -46M-20 -18H20', '#8a6a58', 3) : '') +
  form('M-5 -84H5V-152H-5Z', '#8a5a44', { w: 2.4 }) + form('M-9 -152L-7 -174H7L9 -152Z', '#6b4a3e', { w: 2.4 }) + dot(-12, -158, 2.6, INK) + dot(-12, -167, 2.6, INK) + dot(12, -158, 2.6, INK) + dot(12, -167, 2.6, INK) +
  form('M0 -90C16 -92 22 -80 18 -70C15 -62 17 -56 23 -48C34 -30 22 -8 0 -8C-22 -8 -34 -30 -23 -48C-17 -56 -15 -62 -18 -70C-22 -80 -16 -92 0 -90Z', '#e0a56c', { w: 2.8, shade: 'M-40 -100H-10C-16 -70 -22 -30 -6 0H-40Z' }) + dot(0, -56, 8, INK) + line('M-9 -24H9', INK, 4) + line('M-2 -24V-150M2 -24V-150', '#f6ead6', 1);
A.guitar = { id: 'guitar', name: 'Guitar', group: 'Living', w: .5, d: .4, h: 170, colors: ['#e0a56c'], draw: () => { const p = iso(.25, .2); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="32" ry="13" fill="#5d4a6b" opacity=".2"/><g transform="translate(${p[0]} ${p[1]})">${guitarArt()}</g>`; } };

/* the player's mobile, lying on the side table until it is picked up */
const mobileArt = c => form('M-9 -15Q-9 -19 -5 -19H5Q9 -19 9 -15V15Q9 19 5 19H-5Q-9 19 -9 15Z', c, { w: 2.4, shade: 'M3 -24H14V24H3Z' }) + dot(-3.6, -12.6, 3.2, INK) + dot(-3.6, -12.6, 1.4, '#9fd3e6');
A.mobile = { id: 'mobile', name: 'Mobile phone', group: 'Living', w: .42, d: .4, h: 30, small: true, colors: ['#e0a3a8'], draw: () => { const p = iso(.21, .2); return form(`M${p[0] - 22} ${p[1] - 1}L${p[0] + 2} ${p[1] - 13}L${p[0] + 22} ${p[1] - 3}L${p[0] - 2} ${p[1] + 9}Z`, '#4b4152', { w: 2.4 }) + `<path d="M${p[0] - 16} ${p[1] - 1}L${p[0] + 2} ${p[1] - 10}L${p[0] + 16} ${p[1] - 3}L${p[0] - 2} ${p[1] + 6}Z" fill="#9fd3e6"/>`; } };

const TE = '#5f9b98', M = '#a7cdc7', PK = '#e0a3a8', YE = '#eec27e', OAK = '#e0b48f', DK = '#96694a', WH = '#f8f3ec';
const room = (name, floor, L, R) => { const f = q => ({ id: q[0], c: q[1] }); return { name, floor, L: f(L), R: f(R || L) }; };
const it = (uid, id, x, y, o) => ({ uid, id, x, y, ...o }), up = (uid, id, u, z, o) => ({ uid, id, side: 'R', u, z, ...o });
const home = H.empty(), F = { flip: 1 };
Object.assign(home.levels[0], { layout: 'four', sx: 5.5, sy: 4.2,
  rooms: [room('Living room', 'herringbone', ['wainscot', '#8dbdb8']), room('Kitchen', 'check-sage', ['half-tile', M]), room('Bedroom', 'carpet-pink', ['floral', '#ddd2e4']), room('Bathroom', 'hex', ['subway', M])],
  openings: [{ uid: 'door', side: 'L', id: 'glazed', u: 3.02, z: 0, c: TE }, { uid: 'w1', side: 'L', id: 'arched', u: 1.05, dress: 'curtains', dc: YE }, { uid: 'w2', side: 'R', id: 'single', u: 3.95 }, { uid: 'w3', side: 'R', id: 'single', u: 8.05, dress: 'slats', dc: WH }, { uid: 'w4', side: 'L', id: 'round', u: 5.4, z: 190 }].map(o => ({ ...o, z: o.z ?? Build.spec(o).z })),
  items: [
    up('tv', 'tv-oled', 1.05, 98), it('unit', 'tv-unit', 1.05, .05, { c: DK }), it('succ', 'succulent', 1.15, .15, { c: PK }), it('ptable', 'side-table', .12, .1, { c: OAK }), it('phone', 'mobile', .17, .15),
    it('sofa', 'sofa-2', .1, .95, { ...F, c: TE }), it('rug', 'rug-round', 1.75, 1.25, { c: YE }), it('guitar', 'guitar', 3.32, .12), it('desk', 'desk', 3.82, .03, { c: OAK }), it('laptop', 'laptop', 4.15, .12), it('dlamp', 'lamp-desk', 4.85, .15), it('chair', 'chair-office', 4.15, .82, { back: 1, c: YE }), it('plant', 'monstera', 4.75, 3.45, { c: WH }),
    it('fridge', 'fridge-bottom', 5.68, .04, { c: M }), it('cooker', 'cooker', 6.7, .02, { c: WH }), it('sink', 'sink', 7.65, 0, { c: M }), it('drawers', 'counter-drawers', 8.86, 0, { c: M }), it('herbs', 'herbs', 9.05, .3, { c: WH }), up('hood', 'hood', 6.7, 180),
    it('table', 'dining-round', 7.75, 2.15, {}), it('c1', 'chair-dining', 8.05, 1.62, { c: TE }), it('c2', 'chair-dining', 8.95, 2.45, { c: TE, flip: 1, back: 1 }), it('snake', 'snake-plant', 9.35, 3.45, { c: YE }),
    it('bed', 'bed-double', .08, 4.95, { ...F, c: '#a48db3' }), it('books', 'bookshelf', .03, 6.9, { ...F, c: DK }), it('rug2', 'rug-long', 2.45, 5.2, { c: '#c26f62' }), it('bean', 'beanbag', 4.3, 6.85, { c: PK }),
    it('basin', 'basin', 5.75, 4.32), it('toilet', 'toilet', 6.45, 4.3), it('shower', 'shower', 8.85, 6.85), it('mat', 'rug-round', 6.6, 5.6, { c: M }), it('fern', 'fern', 9.3, 4.4, { c: WH })
  ] });
const L0 = home.levels[0], { w: W, d: D } = home, itemOf = uid => L0.items.find(i => i.uid === uid);

/* things that can be used: where to stand, which way to look, and where the pin floats */
const USE = {
  fridge: { at: [6.1, 1.15], dir: 'NE', pin: [6.1, .4, 225], icon: 'eat', name: 'Fridge' }, cooker: { at: [7.15, 1.15], dir: 'NE', pin: [7.15, .4, 175], icon: 'cooking', name: 'Cook' }, table: { at: [7.5, 1.75], dir: 'SE', pin: [8.35, 2.75, 135], icon: 'coffee', name: 'Sit at the table' },
  bed: { at: [2.45, 5.9], dir: 'NW', pin: [.9, 5.85, 110], icon: 'nap', name: 'Bed' }, shower: { at: [8.5, 7.3], dir: 'SE', pin: [9.35, 7.4, 235], icon: 'shower', name: 'Shower' },
  guitar: { at: [3.2, 1.1], dir: 'SW', pin: [3.55, .3, 200], icon: 'music', name: 'Guitar' }, phone: { at: [1.42, .98], dir: 'NW', pin: [.4, .35, 130], icon: 'phone', name: 'Your mobile' }, desk: { at: [4.5, 1.8], dir: 'NE', pin: [4.6, .3, 155], icon: 'desk', name: 'Desk' },
  sofa: { at: [1.45, 1.9], dir: 'SE', pin: [.55, 1.9, 120], icon: 'comfort', name: 'Sofa' }, tv: { at: [2.2, 1.9], dir: 'NE', pin: [2.2, 0, 235], icon: 'tv', name: 'TV' }, plant: { at: [3.55, 3.6], dir: 'SE', pin: [5.05, 3.75, 140], icon: 'garden', name: 'Water the plant' },
  snake: { at: [8.45, 3.75], dir: 'SE', icon: 'garden', name: 'Water the plant' }, fern: { at: [8.7, 4.85], dir: 'SE', icon: 'garden', name: 'Water the fern' }, basin: { at: [6.15, 5.2], dir: 'SE', icon: 'hygiene', name: 'Bathroom sink' },
  books: { at: [1.05, 7.45], dir: 'NW', pin: [.3, 7.45, 215], icon: 'reading', name: 'Bookshelf' }, bean: { at: [4.15, 6.55], dir: 'SW', icon: 'reading', name: 'Bean bag' }, rug: { at: [2.9, 2.5], dir: 'SE', name: 'Rug' },
  door: { at: [.4, 3.45], dir: 'NW', pin: [0, 3.5, 235], icon: 'street', name: 'Go to street' }
};
const TOUCH = { fridge: 'fridge', cooker: 'cooker', hood: 'cooker', bed: 'bed', shower: 'shower', guitar: 'guitar', phone: 'phone', ptable: 'phone', desk: 'desk', laptop: 'desk', chair: 'desk', dlamp: 'desk', sofa: 'sofa', tv: 'tv', unit: 'tv', plant: 'plant', snake: 'snake', fern: 'fern', basin: 'basin', books: 'books', bean: 'bean', table: 'table', c1: 'table', c2: 'table' };
const REST = [2.9, 2.5], GUEST = [4.1, 2.3];

/* ---- finding a way: a grid of quarter tiles, with furniture and the low walls blocked ---- */
const S = 4, NX = W * S, NY = D * S, wallsIn = parts.innerWalls(L0, W, D), solid = [...wallsIn.map(q => [q.x0 - .16, q.y0 - .16, q.x1 + .16, q.y1 + .16]), ...L0.items.filter(i => !A[i.id].flat && !A[i.id].air && !H.onWall(i) && !A[i.id].small).map(i => { const [a, b] = H.size(i); return [i.x - .14, i.y - .14, i.x + a + .14, i.y + b + .14]; })];
const open = (x, y) => x > .2 && y > .2 && x < W - .2 && y < D - .2 && !solid.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
const free = Array.from({ length: (NX + 1) * (NY + 1) }, (_, i) => open(i % (NX + 1) / S, Math.floor(i / (NX + 1)) / S));
const near = (x, y) => { let b = 0, q = 1e9; free.forEach((f, i) => { if (!f) return; const d = Math.hypot(i % (NX + 1) / S - x, Math.floor(i / (NX + 1)) / S - y); if (d < q) { q = d; b = i; } }); return b; };
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 12); for (let i = 0; i <= n; i++) if (!open(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
function route(from, to) {
  if (clear(from, to)) return [to]; const N = NX + 1, s = near(...from), e = near(...to), cost = new Map([[s, 0]]), prev = new Map(), todo = new Set([s]);
  while (todo.size) { let c = -1; for (const i of todo) if (c < 0 || cost.get(i) < cost.get(c)) c = i; todo.delete(c); if (c === e) break; const x = c % N, y = (c - x) / N;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const X = x + dx, Y = y + dy, i = Y * N + X; if ((!dx && !dy) || X < 0 || Y < 0 || X > NX || Y > NY || !free[i] || (dx && dy && (!free[y * N + X] || !free[Y * N + x]))) continue; const k = cost.get(c) + Math.hypot(dx, dy); if (k < (cost.get(i) ?? 1e9)) { cost.set(i, k); prev.set(i, c); todo.add(i); } } }
  const raw = []; for (let i = e; i !== undefined; i = prev.get(i)) raw.unshift([i % N / S, Math.floor(i / N) / S]); const out = []; let at = from; for (let i = 0; i < raw.length;) { let j = raw.length - 1; while (j > i && !clear(at, raw[j])) j--; out.push(raw[j]); at = raw[j]; i = j + 1; } return [...out, to];
}

/* ---- drawing ---- */
const NS = 'http://www.w3.org/2000/svg', group = s => { const g = document.createElementNS(NS, 'g'); g.innerHTML = s; return g; };
let svg, layer, boxes, me, guest, extra, hold = '', look, pos = [...REST], way = [], dir = 'SE', step = 0, mood = 'calm', pose = '', onWay = null, guestLook = null;
function sorted(all) { const out = []; all = [...all].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0); while (all.length) { let k = all.findIndex(p => !all.some(q => q !== p && ((q.x1 <= p.x0 + .1 && q.y0 < p.y1) || (q.y1 <= p.y0 + .1 && q.x0 < p.x1)))); out.push(all.splice(Math.max(0, k), 1)[0]); } return out; }
const viewBox = H.levelBox(home);
function mount(el, cfg) {
  look = cfg; svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', viewBox.join(' ')); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Your home');
  svg.append(group(Town.run(() => parts.shellOf(home, 0, false), 0)), group(L0.items.filter(H.onWall).map(i => parts.tagged(parts.wallPos(i), i.z, 0)).join('')), group(L0.items.filter(i => A[i.id].flat).map(i => parts.tagged(i, 0, 0)).join('')));
  layer = document.createElementNS(NS, 'g'); svg.append(layer);
  boxes = sorted([...wallsIn.map(q => ({ ...q, draw: () => Town.run(q.draw, 0) })), ...parts.boxesOf(L0.items, 0)]); for (const b of boxes) { b.el = group(b.draw()); layer.append(b.el); }
  for (const u in TOUCH) for (const g of svg.querySelectorAll(`[data-uid="${u}"]`)) { g.dataset.use = TOUCH[u]; g.classList.add('use'); } const d = svg.querySelector('[data-op=door]'); d.dataset.use = 'door'; d.classList.add('use');
  me = document.createElementNS(NS, 'g'); guest = document.createElementNS(NS, 'g'); extra = document.createElementNS(NS, 'g'); layer.append(me); el.prepend(svg); draw();
}
/* switch a thing on or off: fridge door, hob, water, screens */
function set(uid, on) { const i = itemOf(uid); if (!!i.on === on) return; i.on = on; const w = H.onWall(i), p = w ? parts.wallPos(i) : i; for (const g of svg.querySelectorAll(`[data-uid="${uid}"]`)) { const b = A[i.id].small ? L0.items.find(q => Decor.TOPS[q.id] && q !== i && i.x >= q.x && i.x < q.x + H.size(q)[0] && i.y >= q.y && i.y < q.y + H.size(q)[1]) : null; g.innerHTML = group(parts.tagged(p, w ? i.z : b ? Decor.TOPS[b.id] : 0, 0)).firstChild.innerHTML; } }
/* the character goes in front of what is behind them and behind what is in front */
function place(el, [x, y]) {
  const r = .18, s = x - y; let before = null;
  for (const b of boxes) { if (s + .9 < b.x0 - b.y1 || s - .9 > b.x1 - b.y0) continue; const front = b.x0 >= x + r - .12 || b.y0 >= y + r - .12, back = b.x1 <= x - r + .12 || b.y1 <= y - r + .12; if (front && !back) { before = b.el; break; } }
  if (before) { if (el.nextSibling !== before) layer.insertBefore(el, before); } else if (layer.lastChild !== el) layer.append(el);
}
/* ---- things in the hands. The character file is not changed: the arms are left out and drawn again, bent, round the thing.
   Numbers are places on the 200 x 280 character canvas, looking down-right: L and R are elbow then hand, L is on the viewer's left. ---- */
const SHO = [[83, 134], [118, 134]];
const at = (x, y, s, k = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${s}</g>`, moving = (cls, s) => `<g class="${cls}">${s}</g>`;
/* a sticker from icons.js as a plain drawing, centred on 0, 0 */
const picture = (id, size) => `<g transform="translate(${-size / 2} ${-size / 2}) scale(${size / 64})">${Icons.svg(id, { edge: false }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
const pageArt = c => form('M0 -13L-35 -21V11L0 20L35 11V-21Z', c, { w: 2.6, shade: 'M-40 -30H-12V30H-40Z' }) + line('M-32 -24Q-14 -24 0 -16Q14 -24 32 -24', INK, 6.4) + line('M-32 -24Q-14 -24 0 -16Q14 -24 32 -24', '#fdf6e8', 3) + line('M0 -12V18', dk(c, .35), 3) + line('M10 -5L26 -9M10 2L20 -.5', '#fdf3e6', 3);
const canArt = () => line('M-17 -2C-34 -6 -32 18 -15 14', INK, 8) + line('M-17 -2C-34 -6 -32 18 -15 14', '#8dbdb8', 4) + form('M14 8L36 -12L40 -7L17 18Z', '#8dbdb8', { w: 2.4 }) + form('M33 -18L45 -8L41 -3L30 -13Z', '#eec27e', { w: 2.4 }) + form('M-18 -10H17L19 20H-20Z', '#8dbdb8', { w: 2.6, shade: 'M-24 -14H-9V24H-24Z' }) + line('M-12 -10Q0 -28 12 -10', INK, 6.5) + line('M-12 -10Q0 -28 12 -10', '#a7cdc7', 2.6);
const panArt = () => form('M-20 0C-20 14 20 14 20 0Z', '#5b5563', { w: 2.4 }) + dot(0, 0, 21, INK, 8.6) + dot(0, 0, 18.6, '#7b7482', 6.4) + line('M-20 3L-40 9', INK, 8.4) + line('M-20 3L-40 9', '#8a5a44', 4.6);
const eggArt = form('M-14 0C-16 -6 -4 -8 2 -7C12 -8 17 -2 13 2C8 7 -12 7 -14 0Z', '#fffaf2', { w: 2 }) + dot(1, -2, 5, '#f0b64f', 3.4);
const puff = (x, y) => moving('puff', line(`M${x} ${y}q-6 -8 0 -15t0 -15M${x + 13} ${y - 3}q-6 -8 0 -14t0 -13`, '#fffaf2', 4));
const COVERS = { mystery: '#6f6a9c', cooking: '#c26f62', garden: '#7fa06d' };
const HEADS = ['hair-behind', 'hair-braids', 'hair-buns', 'head', 'face', 'hair-front', 'ear', 'glasses', 'hat', 'hair-back'];
/* two: both hands are on the thing. An arm that is left out hangs down as the character file draws it. turn: the class that swings the forearm from the elbow */
const HOLD = {
  text: { two: 1, L: [68, 156, 92, 167, 7, -4], R: [137, 155, 116, 167, -7, -4], draw: () => at(104, 156, mobileArt('#e0a3a8'), 1, 4) },
  call: { L: [59, 144, 60, 111], draw: () => at(58, 99, mobileArt('#e0a3a8'), 1, -12) },
  food: { two: 1, L: [66, 156, 82, 169, 5, -5], R: [138, 155, 126, 169, -5, -5], draw: k => dot(104, 163, 27, INK, 10.5) + dot(104, 162, 24.6, '#fdf6e8', 8.4) + at(104, 150, picture(k, 38)) },
  bite: { R: [140, 150, 130, 120, -7, -3], turn: 'bite', draw: k => k === 'hunger' ? line('M137 126L117 109', INK, 7) + line('M137 126L117 109', '#d9d3dc', 3.6) + dot(114, 107, 7, INK, 5.4) + dot(114, 107, 4.8, '#d99a55', 3.4) : at(119, 111, picture(k, 30)) },
  mug: { R: [140, 150, 133, 120], turn: 'bite', draw: () => at(119, 114, line('M9 -5C20 -7 20 9 9 7', INK, 7) + line('M9 -5C20 -7 20 9 9 7', '#8dbdb8', 3) + form('M-11 -11H11L9 12H-9Z', '#8dbdb8', { w: 2.4, shade: 'M-14 -14H-5V14H-14Z' })) + puff(112, 96) },
  book: { two: 1, L: [65, 155, 75, 169, 7, -4], R: [141, 154, 135, 169, -7, -4], draw: k => at(105, 160, pageArt(COVERS[k] || COVERS.mystery)) },
  remote: { R: [139, 153, 148, 136, -4, -6], draw: () => at(152, 126, form('M-5 -15H5V13H-5Z', '#4b4152', { w: 2.2 }) + dot(0, -9, 2.4, '#ee8f7c') + dot(0, -2, 1.8, '#fdf3e6') + dot(0, 4, 1.8, '#fdf3e6'), 1, 28) },
  can: { R: [138, 147, 159, 137], turn: 'pour', draw: () => at(154, 157, canArt(), 1, 14) + moving('drip', [[197, 158], [203, 172], [196, 182], [205, 192]].map(q => form(`M${q[0]} ${q[1]}q5 7 0 10q-5 -3 0 -10Z`, '#9fd3e6', { w: 1.4 })).join('')) },
  pan: { R: [137, 152, 153, 134], turn: 'toss', draw: () => at(191, 125, panArt()) + moving('flip', at(191, 119, eggArt)) + puff(185, 89) },
  reach: { R: [139, 145, 154, 124], draw: () => '' },
  brush: { R: [140, 150, 132, 118, -6, -3], turn: 'scrub', draw: () => line('M139 121L111 109', INK, 6.4) + line('M139 121L111 109', '#ee8f7c', 3.4) + line('M109 105L115 107.500', INK, 8) + line('M109 105L115 107.500', '#fffaf2', 5) + dot(105, 110, 4.4, INK) + dot(105, 110, 3, '#fffaf2') + dot(109, 114, 3.6, INK) + dot(109, 114, 2.3, '#fffaf2') },
  flowers: { two: 1, L: [66, 156, 94, 171, 6, -4], R: [138, 155, 114, 171, -6, -4], draw: () => line('M104 172L92 132M104 172L104 126M104 172L117 133', '#7f9b7c', 4) + [[90, 128, '#e0a3a8'], [104, 121, '#eec27e'], [118, 129, '#c26f62'], [97, 138, '#fbf0df'], [111, 138, '#a48db3']].map(q => dot(q[0], q[1], 9, INK) + dot(q[0], q[1], 6.6, q[2]) + dot(q[0], q[1], 2.4, '#fff3d0')).join('') + form('M86 146L122 146L110 180H98Z', '#f3d9c4', { w: 2.6, shade: 'M80 140H97L103 184H90Z' }) },
  type: { two: 1, L: [66, 155, 60, 146], R: [138, 154, 149, 146], draw: () => '' },
  guitar: { L: [64, 156, 92, 171, 6, 3], R: [139, 158, 147, 144, -5, -4], strum: 1, draw: () => at(98, 168, `<g transform="translate(0 41)">${guitarArt(false)}</g>`, .92, 62) }
};
/* ---- the arm: a round shoulder, an elbow and a wrist. The upper arm and the forearm are separate pieces that share the elbow,
   so the far arm can start behind the body and still reach in front of it, and a forearm can swing without coming loose ---- */
const seg = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`, mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], M2 = (a, b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
/* fill with the shade on the left, like the rest of the figure */
const flesh = (a, b, c, w, cap) => seg(M2(a, b), dk(c, .16), w, cap) + `<g transform="translate(${w * .14} 0)">${seg(M2(a, b), c, w * .72, cap)}</g>`;
const longSleeve = c => c.top !== 'tee' && c.top !== 'dress', hem = (a, b, w) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * w, y = (b[0] - a[0]) / d * w; return line(`M${b[0] - x} ${b[1] - y}L${b[0] + x} ${b[1] + y}`, INK, 2.8); };
const stripes = (a, b, c) => c.top === 'stripes' ? `<path d="${M2(a, b)}" stroke="#fbf3e4" stroke-width="15" stroke-dasharray="4 6" stroke-dashoffset="-5" fill="none"/>` : '';
function upper(c, i, q) {
  const a = SHO[i], e = [q[0], q[1]]; if (longSleeve(c)) return seg(M2(a, e), INK, 19.6) + flesh(a, e, c.topC, 14.2) + stripes(a, e, c);
  const h = mid(a, e, .82); return seg(M2(a, e), INK, 15.8) + flesh(a, e, c.skin, 10.4) + dot(a[0], a[1], 10.4, INK) + seg(M2(a, h), INK, 20.8, 'butt') + dot(a[0], a[1], 7.6, dk(c.topC, .16)) + flesh(a, h, c.topC, 15.2, 'butt') + dot(a[0] + 1, a[1], 6.500, c.topC) + hem(a, h, 9);
}
function fore(c, q) {
  const e = [q[0], q[1]], w = [q[2], q[3]], s = seg(M2(e, w), INK, 15.4, 'butt') + flesh(e, w, c.skin, 10.4); if (!longSleeve(c)) return s;
  const h = mid(e, w, .66); return s + seg(M2(e, h), INK, 18.8, 'butt') + flesh(e, h, c.topC, 13.6, 'butt') + dot(e[0], e[1], 6.800, c.topC) + stripes(e, h, c) + hem(e, h, 8);
}
const fist = (c, q) => dot(q[2], q[3], 8.8, INK) + dot(q[2], q[3], 6.1, dk(c.skin, .1)) + dot(q[2] + .9, q[3] - .3, 5.2, c.skin) + (q.length > 4 ? line(`M${q[2] + q[4] * .3} ${q[3] + q[5] * .3}l${q[4]} ${q[5]}`, INK, 7.4) + line(`M${q[2]} ${q[3]}l${q[4] * 1.3} ${q[5] * 1.3}`, c.skin, 3.6) : '');
/* swing a piece round the elbow */
const swing = (cls, q, s) => cls ? `<g transform="translate(${q[0]} ${q[1]})"><g class="${cls}"><g transform="translate(${-q[0]} ${-q[1]})">${s}</g></g></g>` : s;
const NOT_HEAD = ['shadow', 'bag', 'leg-far', 'leg-near', 'arm-far', 'arm-near', 'bottom', 'hood', 'torso', 'bib', 'apron', 'bag-strap'];
/* the whole figure on its canvas, with or without something in the hands. hold is "book" or "book:garden" */
function figure(cfg, o, hold, parts) {
  const c = { ...cfg, carry: false }; if (!hold) return Chibi.render(c, parts ? { ...o, only: parts } : o);
  const [k, kind] = hold.split(':'), h = HOLD[k], back = o.dir[0] === 'N', flip = s => s && o.dir[1] === 'W' ? `<g transform="translate(200 0) scale(-1 1)">${s}</g>` : s;
  const far = back ? 'L' : 'R', near = back ? 'R' : 'L', up = q => h[q] ? upper(c, q === 'L' ? 0 : 1, h[q]) : '', art = h.draw(kind), one = h.L && h.R ? '' : h.L ? 'L' : 'R';
  const front = one ? swing(h.turn, h[one], fore(c, h[one]) + art + fist(c, h[one])) : h.strum ? art + fore(c, h.R) + fist(c, h.R) + swing('strum', h.L, fore(c, h.L) + fist(c, h.L)) : fore(c, h.L) + fore(c, h.R) + art + fist(c, h.L) + fist(c, h.R);
  const behind = back && one !== 'R', has = q => (!parts || parts.includes(q)) && !(q === 'arm-far' && h[far]) && !(q === 'arm-near' && h[near]), show = l => { const only = l.filter(has); return Chibi.render(c, { ...o, only }); };
  return (parts && !parts.includes('hair-behind') ? '' : show(['hair-behind'])) + flip((behind ? front : '') + up(far)) + show(NOT_HEAD) + flip(up(near)) + show(HEADS.filter(q => q !== 'hair-behind')) + flip(behind ? '' : front);
}
const body = (cfg, o = {}, held = '') => `<g transform="translate(-${100 * K} -${252 * K}) scale(${K})">${figure(cfg, { dir: 'SE', ...o }, held)}</g>`;
const LEGS = ['leg-far', 'leg-near'];
const REST_OF = ['hair-behind', 'arm-far', 'bottom', 'hood', 'torso', 'bib', 'apron', 'arm-near', 'hair-braids', 'hair-buns', 'head', 'face', 'hair-front', 'ear', 'glasses', 'hat', 'hair-back'];
/* sitting: the legs are folded, so the figure is shorter; z is the height of the seat */
const sit = (cfg, d, z, held) => `<g transform="translate(-78 ${-224 * K - z + 34}) scale(${K})"><g transform="translate(0 104) scale(1 .48)">${Chibi.render({ ...cfg, carry: false }, { dir: d, only: LEGS, shadow: false })}</g>${figure(cfg, { dir: d, shadow: false }, held, REST_OF)}</g>`;
/* what stands on the table in front of someone who eats or drinks */
const dish = h => h.startsWith('bite:') ? dot(0, 0, 21, INK, 10) + dot(0, -.8, 19, '#fdf6e8', 8) + `<g transform="translate(0 -10)">${picture(h.slice(5), 32)}</g>` : dot(0, 0, 15, INK, 7) + dot(0, -.6, 13, '#fdf6e8', 5.4);
const POSE = {
  away: { at: [.1, 3.5], sort: [.4, 3.5], draw: () => '' },
  sofa: { at: [.75, 1.9], sort: [1.3, 1.9], draw: (c, h) => sit(c, 'SE', 46, h) }, bean: { at: [4.68, 7.34], sort: [5.05, 7.8], draw: (c, h) => sit(c, 'SW', 24, h) }, desk: { at: [4.52, 1.2], sort: [4.5, .7], draw: c => sit(c, 'NE', 52, 'type') }, table: { at: [8.34, 1.95], sort: [8.34, 2.02], draw: (c, h) => sit(c, 'SW', 50, h),
    over: { at: [8.36, 2.52, 74], sort: [8.35, 3.5], draw: dish } },
  bed: { at: [.62, 5.95], sort: [2.4, 6], draw: c => `<g transform="translate(6 -58) rotate(-62) scale(${K * .92}) translate(-102 -92)">${Chibi.render({ ...c, carry: false }, { only: HEADS, blink: true, shadow: false })}</g><g class="zz" fill="#fffaf2" stroke="${INK}" stroke-width="5" paint-order="stroke" font-family="Mochiy Pop One,sans-serif" font-size="30"><text x="28" y="-120">Z</text><text x="56" y="-150" font-size="22">z</text></g>` },
  shower: { at: [9.37, 7.4], sort: [9.9, 7.95], draw: c => body(c, { dir: 'SW', only: HEADS, shadow: false, blink: true }) + [[-22, -72, 24], [20, -66, 26], [-4, -84, 26], [-26, -38, 26], [24, -34, 26], [0, -48, 28], [-14, -14, 24], [16, -12, 24]].map(q => form(Chibi.lib.cloud(q[0], q[1], q[2] * .72, q[2] * .55, 8, 8), '#fdfbf7', { w: 1.8 })).join('') + `<path d="M-71 -198L0 -163V32L-71 -3ZM71 -198L0 -163V32L71 -3Z" fill="#cfe9ea" opacity=".4"/>` },
  guitar: { at: [3.3, 1.55], sort: [3.3, 1.55], draw: c => body(c, { dir: 'SW' }, 'guitar') }
};
function draw() {
  const c = { ...look, expr: mood }, P = POSE[pose]; me.innerHTML = P ? P.draw(c, hold) : body(c, { dir, ...(way.length ? { walk: step } : {}) }, hold); const p = iso(...(P ? P.at : pos)); me.setAttribute('transform', `translate(${p[0]} ${p[1]})`); place(me, P ? P.sort : pos);
  if (P?.over && hold) { const q = iso(...P.over.at); extra.innerHTML = P.over.draw(hold); extra.setAttribute('transform', `translate(${q[0]} ${q[1]})`); place(extra, P.over.sort); } else extra.remove(); API.moved?.();
}
let raf = 0, last = 0;
function move(t) {
  if (!way.length) { raf = 0; return; } if (t - last > 66) { let left = 2.1 * Math.min(.2, (t - last) / 1000) * API.pace(); last = t; step = (step + left * .62) % 1;
    while (left > 0 && way.length) { const dx = way[0][0] - pos[0], dy = way[0][1] - pos[1], d = Math.hypot(dx, dy); if (d > .01) dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'SE' : 'NW') : (dy > 0 ? 'SW' : 'NE'); if (d <= left) { pos = [...way.shift()]; left -= d; } else { pos = [pos[0] + dx / d * left, pos[1] + dy / d * left]; left = 0; } }
    if (!way.length) { const f = onWay; onWay = null; draw(); raf = 0; f?.(); return; } draw(); } raf = requestAnimationFrame(move);
}
/* walk to a named thing (or a point) and then call back; leaving a pose first steps out beside the thing */
function walk(to, then, still) { const u = USE[to], at = u ? u.at : to, end = () => { if (u) dir = u.dir; draw(); then?.(); }; pose = ''; onWay = end; if (still) { way = []; pos = [...at]; onWay = null; return end(); } way = route(pos, at); if (!raf) { last = performance.now(); raf = requestAnimationFrame(move); } }
const API = {
  body, sit, figure, dish: h => /^(bite|mug)/.test(h) ? dish(h) : '',
  floor(px, py) { const a = (px / 100 * viewBox[2] + viewBox[0] - 600) / 70, b = (py / 100 * viewBox[3] + viewBox[1] - 330) / 35; return [(a + b) / 2, (b - a) / 2]; },
  USE, REST, viewBox, home, mount, walk, set, pace: () => 1, moved: null, isOn: uid => !!itemOf(uid).on, free: open, route, snap(x, y) { const i = near(x, y); return open(x, y) ? [x, y] : [i % (NX + 1) / S, Math.floor(i / (NX + 1)) / S]; }, size: () => [W, D],
  stop() { way = []; onWay = null; }, hold(h) { if (hold === (h || '')) return; hold = h || ''; const m = svg.querySelector('[data-uid=phone]'); if (m) m.style.visibility = /^(text|call)$/.test(hold) ? 'hidden' : ''; draw(); }, turn(d) { dir = d; draw(); },
  /* one still figure, for the page of pieces */ still(c, d, h) { return `<svg viewBox="26 6 210 270" role="img" aria-label="${h.split(':')[0]}">${figure(c, { dir: d }, h)}</svg>`; },
  pose(n) { pose = n || ''; const g = svg.querySelector('[data-uid=guitar]'); if (g) g.style.visibility = pose === 'guitar' ? 'hidden' : ''; draw(); }, mood(m) { if (m !== mood) { mood = m; draw(); } }, look(c) { look = c; draw(); },
  guest(c) { if (c) { guest.innerHTML = body(c, { dir: 'SW' }); const p = iso(...GUEST); guest.setAttribute('transform', `translate(${p[0]} ${p[1]})`); place(guest, GUEST); } else guest.remove(); },
  /* percent of the picture, for HTML laid over it */
  at(x, y, z = 0) { const p = iso(x, y, z); return [(p[0] - viewBox[0]) / viewBox[2] * 100, (p[1] - viewBox[1]) / viewBox[3] * 100]; }, head() { const P = POSE[pose], q = P ? P.at : pos; return API.at(q[0], q[1], pose === 'bed' ? 130 : P && pose !== 'guitar' && pose !== 'shower' ? 190 : 200); }, busy: () => way.length > 0, get pos() { return pos; }
};
window.Flat = API;
})();
