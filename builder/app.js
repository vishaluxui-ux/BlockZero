{
const $ = i => document.getElementById(i), A = Home.A, { size, onWall, NAMES, LAWN, H: WALL, RISE } = House, KEY = 'blockzero-house';
/* sizes of the house in floor boxes; one box is 3 x 3 ft */
const W0 = 5, W1 = 16, D0 = 5, D1 = 14, MIN = 2, FT = 3;
const TABS = [['rooms', 'Rooms'], ['walls', 'Walls'], ['floors', 'Floors'], ['windows', 'Windows'], ['doors', 'Doors'], ['lights', 'Lights, fans'], ['plants', 'Plants'], ['furniture', 'Furniture'], ['roof', 'Roof']];
/* groups of things for each tab: inside the house, and in the garden */
const SETS = {
  lights: [['Lights', 'Fans'], ['Lights']], plants: [['Indoor plants'], ['Outdoor plants']],
  furniture: [['Sofas and chairs', 'Tables', 'Beds and storage', 'Kitchen', 'Small appliances', 'TV and electronics', 'Bathroom', 'Laundry and cleaning', 'Cooling and heating', 'Stairs', 'Lights and decor', 'People'], ['Garden pieces', 'Garden', 'People']]
};
const SHORT = { 'Sofas and chairs': 'Seats', 'Beds and storage': 'Beds, storage', 'Small appliances': 'Worktop', 'TV and electronics': 'TV, music', 'Laundry and cleaning': 'Laundry', 'Cooling and heating': 'Cooling', 'Lights and decor': 'Rugs, decor', Garden: 'Park pieces' };

/* ---- the house being built, kept in this browser and, where there is one, in the player's own storage ---- */
const okC = c => typeof c === 'string' && /^#[0-9a-f]{3,6}$/i.test(c), num = (v, a, b, d = a) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;
function clean(s) {
  const h = JSON.parse(s), e = House.empty(), wall = (f, g) => f && Build.WALLS[f.id] ? { id: f.id, c: okC(f.c) ? f.c : Build.WALLS[f.id].colors[0] } : g;
  e.w = num(h.w, W0, W1, 10); e.d = num(h.d, D0, D1, 8); e.floors = Math.round(num(h.floors, 1, 3, 3)); e.ext = wall(h.ext, e.ext); if (House.ROOFS[h.roof?.id]) e.roof = { id: h.roof.id, c: okC(h.roof.c) ? h.roof.c : e.roof.c }; if (Floors.F[h.ground]) e.ground = h.ground;
  const look = (i, a) => ({ uid: House.uid(), id: i.id, on: typeof i.on === 'boolean' ? i.on : undefined, c: okC(i.c) ? i.c : a.colors[0] });
  const item = i => { const a = A[i.id]; if (!a) return []; const o = look(i, a); return [onWall(i) ? { ...o, side: i.side === 'L' ? 'L' : 'R', u: num(i.u, 0, W1), z: num(i.z, 0, 290, 150) } : { ...o, x: num(i.x, 0, 20), y: num(i.y, 0, 20), flip: i.flip ? 1 : 0, back: i.back ? 1 : 0 }]; };
  const open = o => { const a = Build.spec(o); return a && ['R', 'L', 'FL', 'FR'].includes(o.side) ? [{ ...look(o, a), side: o.side, u: num(o.u, 0, W1), z: num(o.z, 0, 290, a.z), dress: Build.DRESS[o.dress] ? o.dress : 'none', dc: okC(o.dc) ? o.dc : Build.CLOTH[0] }] : []; };
  e.garden = (h.garden || []).flatMap(item);
  e.levels = e.levels.map((l, k) => { const q = h.levels?.[k]; return q ? { layout: House.LAYOUTS[q.layout] ? q.layout : 'one', sx: num(q.sx, MIN, W1, 5), sy: num(q.sy, MIN, D1, 4), rooms: l.rooms.map((r, i) => { const p = q.rooms?.[i] || r; return { name: String(p.name || r.name).replace(/[<>&"]/g, '').slice(0, 30), floor: Floors.F[p.floor] ? p.floor : 'wood', L: wall(p.L, r.L), R: wall(p.R, r.R) }; }), openings: (q.openings || []).flatMap(open), items: (q.items || []).flatMap(item) } : l; });
  return tidy(e);
}
/* keep everything inside the house after its size changes */
function tidy(h) {
  for (const l of h.levels) {
    l.sx = num(l.sx, MIN, h.w - MIN); l.sy = num(l.sy, MIN, h.d - MIN);
    for (const i of l.items) if (onWall(i)) i.u = num(i.u, 0, (i.side === 'R' ? h.w : h.d) - A[i.id].w); else { const [w, d] = size(i); i.x = num(i.x, 0, h.w - w); i.y = num(i.y, 0, h.d - d); }
    l.openings = l.openings.filter((o, n) => { o.u = num(o.u, .1, wide(o.side, h) - Build.spec(o).w - .1); return !l.openings.slice(0, n).some(q => clash(o, q)); });
  }
  for (const i of h.garden) Object.assign(i, House.onLawn(h, i)); return h;
}
const wide = (side, g = h) => side === 'R' || side === 'FL' ? g.w : g.d;
const clash = (a, b) => { const p = Build.spec(a), q = Build.spec(b), m = .15; return a !== b && a.side === b.side && a.u < b.u + q.w + m && b.u < a.u + p.w + m && a.z < b.z + q.h + 10 && b.z < a.z + p.h + 10; };
let h; try { h = clean(localStorage.getItem(KEY)); } catch { h = clean(JSON.stringify(House.sample())); }
let view = 0, room = 0, tab = 'rooms', set = {}, sel = null, night = false, reach = 'room', adding = false, cam = null, home = null, past = [], next = [];
let store = null, waiting = 0, busy = false;
function keep() { const s = JSON.stringify(h); try { localStorage.setItem(KEY, s); } catch {} clearTimeout(waiting); waiting = setTimeout(push, 900); }
async function push() { if (!store) return; if (busy) { waiting = setTimeout(push, 900); return; } busy = true; try { await store.set({ json: JSON.stringify(h) }); } catch {} busy = false; }
/* every change goes through here, so that it can be undone */
function change(f) { const was = JSON.stringify(h); f(); const now = JSON.stringify(h); if (was !== now) { past.push(was); if (past.length > 80) past.shift(); next = []; keep(); } paint(); }
function travel(from, to) { if (!from.length) return; to.push(JSON.stringify(h)); h = JSON.parse(from.pop()); keep(); if (typeof view === 'number' && view >= h.floors) view = h.floors - 1; if (!found()) sel = null; panel(); paint(); }

const lvl = () => typeof view === 'number' ? view : 0, L = () => h.levels[lvl()], outside = () => view === 'out';
const list = () => outside() ? h.garden : L().items;
/* the chosen thing: { t: 'item' | 'op', o, l } or null */
function found() { if (!sel) return null; if (sel.t === 'item') { const o = list().find(i => i.uid === sel.id); return o ? { t: 'item', o } : null; } for (const l of h.levels) { const o = l.openings.find(i => i.uid === sel.id); if (o) return { t: 'op', o, l }; } return null; }

/* ---- camera ---- */
const area = () => { const W = innerWidth, y = innerHeight, ph = W <= 680; return { W, H: y, w: W - (ph ? 0 : W <= 860 ? 348 : 402), h: ph ? y * .52 : y, ph }; };
const look = () => { const a = area(); $('stage').style.setProperty('--px', 1 / cam.s); $('stage').setAttribute('viewBox', `${cam.x - a.w / 2 / cam.s} ${cam.y - a.h / 2 / cam.s} ${a.W / cam.s} ${a.H / cam.s}`); };
const gapX = () => (h.w + h.d) * 70 + 90, gapY = () => (h.w + h.d) * 35 + WALL + 150;
function box() { if (outside()) return House.outBox(h); const b = House.levelBox(h); if (view !== 'all') return b; const n = h.floors; return [b[0], b[1] - 60 - (n > 2 ? gapY() : 0), b[2] + (n > 1 ? gapX() : 0), b[3] + 40 + (n > 2 ? gapY() : 0)]; }
/* all floors at once: ground and first side by side, second above them */
const spot = k => [k === 2 ? gapX() / 2 : k * gapX(), k === 2 ? -gapY() : 0];
function frame() { const a = area(), [x, y, w, d] = box(), row = a.W <= 1100, top = a.ph ? 122 : row ? 176 : 24, bot = a.ph ? 62 : 84, left = row || view === 'all' ? 12 : 160, side = 12, s = Math.min((a.w - left - side) / w, (a.h - top - bot) / d, 2); return { x: x + w / 2 - (left - side) / 2 / s, y: y + d / 2 + (bot - top) / 2 / s, s }; }
function fit() { home = frame(); cam = { ...home }; look(); }
function zoom(k, px, py) { const a = area(), s = Math.max(home.s * .5, Math.min(home.s * 7, cam.s * k)), dx = (px ?? a.w / 2) - a.w / 2, dy = (py ?? a.h / 2) - a.h / 2; cam.x += dx / cam.s - dx / s; cam.y += dy / cam.s - dy / s; cam.s = s; look(); }
addEventListener('resize', fit);
$('in').onclick = () => zoom(1.4); $('out').onclick = () => zoom(1 / 1.4); $('fit').onclick = fit;
const at = e => { const a = area(); return [cam.x + (e.clientX - a.w / 2) / cam.s, cam.y + (e.clientY - a.h / 2) / cam.s]; };

/* ---- drawing ---- */
function draw() {
  const o = { night, grid: sizing() }; if (outside()) return House.outside(h, o); if (view !== 'all') return House.level(h, view, o);
  return Array.from({ length: h.floors }, (_, k) => `<g data-open="${k}" transform="translate(${spot(k).join(' ')})">${House.level(h, k, { ...o, bare: true })}<text class="name" x="${600 + (h.w - h.d) * 35}" y="${330 - WALL - 34}">${NAMES[k]}</text></g>`).join('');
}
/* on the Rooms tab the floor shows its boxes, and dragging them changes the size of the room */
const sizing = () => tab === 'rooms' && typeof view === 'number' && !sel;
const roomy = () => !outside() && view !== 'all' && ['rooms', 'walls', 'floors'].includes(tab) && !sel;
function paint() {
  if (room >= rooms().length) room = 0;
  $('stage').innerHTML = draw(); mark();
  $('who').textContent = outside() ? 'Your house and garden' : view === 'all' ? 'All floors' : `${NAMES[view]}: ${L().rooms[room].name}`;
  document.body.classList.toggle('night', night); $('night').setAttribute('aria-pressed', night); $('undo').disabled = !past.length; $('redo').disabled = !next.length;
  $('levels').innerHTML = [['out', 'Outside'], ...NAMES.map((n, i) => [i, n]).slice(0, h.floors).reverse(), ['all', 'All floors']].map(v => `<button data-view="${v[0]}" aria-pressed="${v[0] === view}">${v[1]}</button>`).join('');
  editor();
}
const rooms = () => House.rects(L(), h.w, h.d);
function mark() {
  if (sel) document.querySelectorAll(`#stage [data-${sel.t === 'op' ? 'op' : 'uid'}="${sel.id}"]`).forEach(e => e.classList.add('sel'));
  if (roomy()) { const r = rooms()[room], p = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]].map(q => Room.iso(q[0], q[1]).join(' ')); $('stage').insertAdjacentHTML('beforeend', `<path class="room" d="M${p.join('L')}Z"/>`); }
  if (sizing()) $('stage').insertAdjacentHTML('beforeend', rooms().map((r, i) => i === room || drag?.size ? sizeTag(r, i === room) : '').join('') + grips(rooms()[room]));
}
/* the lines a room can be pulled by: inner walls (sx, sy) and the front edges of the house (w, d) */
const edges = r => ({ x: [...(r[0] ? [[r[0], 'sx']] : []), [r[2], r[2] === h.w ? 'w' : 'sx']], y: [...(r[1] ? [[r[1], 'sy']] : []), [r[3], r[3] === h.d ? 'd' : 'sy']] });
const ft = v => +(v * FT).toFixed(1), sqft = r => Math.round((r[2] - r[0]) * (r[3] - r[1]) * FT * FT), sizeOf = r => `${ft(r[2] - r[0])} × ${ft(r[3] - r[1])} ft`;
const pinned = (x, y, cls, s, more = '') => { const p = Room.iso(x, y); return `<g class="${cls}"${more} transform="translate(${p[0]} ${p[1]})"><g class="px">${s}</g></g>`; };
function grips(r) {
  const { x, y } = edges(r), mx = (r[0] + r[2]) / 2, my = (r[1] + r[3]) / 2, [cx, kx] = x.at(-1), [cy, ky] = y.at(-1);
  const grip = (px, py, k, turn) => pinned(px, py, 'grip', `<circle r="24" fill="transparent"/><circle class="dot" r="15"/><path transform="rotate(${turn})" d="M-8 0H8M-4.500 -4L-8.500 0L-4.500 4M4.500 -4L8.500 0L4.500 4"/>`, ` data-grip="${k}"`);
  return x.map(e => grip(e[0], my, e[1] + ',', 26.6)).join('') + y.map(e => grip(mx, e[0], ',' + e[1], -26.6)).join('') + grip(cx, cy, `${kx},${ky}`, 90);
}
const sizeTag = (r, on) => pinned((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 'tag' + (on ? '' : ' dim'), `<rect x="-58" y="-23" width="116" height="46" rx="14"/><text y="-3">${sizeOf(r)}</text><text class="small" y="15">${sqft(r).toLocaleString('en')} sq ft</text>`);
const finish = () => outside() ? h.ext : L().rooms[room][rooms()[room][1] === 0 ? 'R' : 'L'];
/* the bar over the house: colours and actions for whatever is chosen */
function editor() {
  const f = found(), at = [...$('edit').children].indexOf(document.activeElement); let cols = [], cur = '', acts = [];
  if (f) { const s = f.t === 'op' ? Build.spec(f.o) : A[f.o.id]; cols = s.colors; cur = f.o.c || cols[0]; if (s.state) acts.push(['state', s.state[1], f.t === 'op' ? !!f.o.on : House.lit(f.o, night)]); if (f.t === 'item' && !s.flat) acts.push(['turn', onWall(f.o) ? 'Other wall' : 'Turn']); acts.push(['copy', 'Copy'], ['remove', 'Remove'], ['done', 'Done']); }
  else if (tab === 'walls' && view !== 'all') { cols = Build.WALLS[finish().id].colors; cur = finish().c; }
  else if (tab === 'roof') { cols = House.ROOFC; cur = h.roof.c; }
  $('edit').hidden = !cols.length && !acts.length;
  $('edit').innerHTML = (cols.length > 1 ? cols.map((c, i) => `<button class="c" data-c="${c}" aria-label="Colour ${i + 1}" aria-pressed="${c === cur}"><i style="background:${c}"></i></button>`).join('') : '') + acts.map(a => `<button data-act="${a[0]}"${a[2] === undefined ? '' : ` aria-pressed="${a[2]}"`}>${a[1]}</button>`).join('');
  if (at >= 0) $('edit').children[Math.min(at, $('edit').children.length - 1)]?.focus();
}

/* ---- the panel ---- */
const tiles = (arr, cls = 'kit') => `<div class="tiles ${cls}">${arr.join('')}</div>`, field = (t, b) => `<fieldset><legend>${t}</legend>${b}</fieldset>`;
const tile = (d, id, svg, name, on) => `<button data-${d}="${id}" aria-pressed="${!!on}">${svg}${name}</button>`;
const seg = (d, opts, cur) => `<div class="seg${opts.length > 2 ? ' three' : ''}">${opts.map(o => `<button data-${d}="${o[0]}" aria-pressed="${o[0] === cur}">${o[1]}</button>`).join('')}</div>`;
const chips = (d, opts, cur, id = '') => `<div class="chips"${id ? ` id="${id}"` : ''}>${opts.map(o => `<button data-${d}="${o[0]}" aria-pressed="${o[0] === cur}">${o[1]}</button>`).join('')}</div>`;
const plan = k => `<svg viewBox="0 0 44 36"><rect x="3" y="3" width="38" height="30" rx="3" fill="#fffaf2" stroke="#4b3832" stroke-width="2.500"/><path d="${{ one: '', side: 'M23 3V33', front: 'M3 18H41', three: 'M23 3V33M23 18H41', four: 'M23 3V33M3 18H41' }[k]}" stroke="#4b3832" stroke-width="2.500"/></svg>`;
const memo = {}, thumb = (k, f) => memo[k] ||= f();
const stepper = (k, t, v, a, b) => `<div class="row"><span>${t}</span><span class="step"><button data-size="${k}:-1" aria-label="Less ${t.toLowerCase()}"${v <= a ? ' disabled' : ''}>−</button><b>${v * FT} ft</b><button data-size="${k}:1" aria-label="More ${t.toLowerCase()}"${v >= b ? ' disabled' : ''}>+</button></span></div>`;
const roomChips = () => outside() || rooms().length < 2 ? '' : field('Room', chips('room', rooms().map((_, i) => [i, L().rooms[i].name]), room));
const group = (cat, f) => { const g = {}; Object.values(cat).forEach(w => (g[w.group || ''] ||= []).push(w)); return Object.entries(g).map(([n, ws]) => field(n, tiles(ws.map(f)))).join(''); };
const PANELS = {
  rooms() {
    const l = L(), split = { side: 'x', front: 'y', three: 'xy', four: 'xy' }[l.layout] || '';
    const r = rooms()[room];
    return (outside() ? '' : `<div class="now"><b>${l.rooms[room].name}</b><span>${sizeOf(r)}</span><span>${sqft(r).toLocaleString('en')} sq ft</span></div><p>Drag the floor boxes, or a round handle, to make this room bigger or smaller. One box is ${FT} × ${FT} ft.</p>` + field(`${NAMES[lvl()]} layout`, tiles(Object.entries(House.LAYOUTS).map(([k, n]) => tile('layout', k, plan(k), n, k === l.layout)), 'plans') + (split.includes('x') ? `<label class="t" for="sx">Move the long wall</label><input type="range" id="sx" min="${MIN}" max="${h.w - MIN}" step=".25" value="${l.sx}">` : '') + (split.includes('y') ? `<label class="t" for="sy">Move the cross wall</label><input type="range" id="sy" min="${MIN}" max="${h.d - MIN}" step=".25" value="${l.sy}">` : '')) + roomChips()
      + field('Name this room', `<input type="text" id="name" maxlength="30" aria-label="Room name" value="${l.rooms[room].name}">`)) + field('Floors in the house', seg('floors', [[1, 'One'], [2, 'Two'], [3, 'Three']], h.floors)) + field('House size', stepper('w', 'Width', h.w, W0, W1) + stepper('d', 'Depth', h.d, D0, D1)) + field('Start again', `<div class="chips"><button data-start="sample">Show home</button><button data-start="empty">Empty house</button></div>`);
  },
  walls: () => (outside() ? '<p>These go on the outside of the house.</p>' : roomChips() + field('Paint', seg('reach', [['room', 'This room'], ['floor', 'Whole floor'], ['house', 'All floors']], reach))) + group(Build.WALLS, w => tile('wall', w.id, thumb('w' + w.id, () => Build.wallSvg(w.id)), w.name, finish().id === w.id)),
  floors: () => (outside() ? '<p>This covers the ground around the house.</p>' : roomChips() + field('Lay it in', seg('reach', [['room', 'This room'], ['floor', 'Whole floor'], ['house', 'All floors']], reach))) + tiles(Object.values(Floors.F).map(f => tile('floor', f.id, thumb('f' + f.id, () => Floors.svg(f.id)), f.name, f.id === (outside() ? h.ground : L().rooms[room].floor)))),
  windows: () => openings('WINDOWS', 'window'), doors: () => openings('DOORS', 'door'),
  lights: () => things('lights'), plants: () => things('plants'), furniture: () => things('furniture'),
  roof: () => tiles(Object.entries(House.ROOFS).map(([k, r]) => tile('roof', k, House.roofSvg(k, h.roof.c), r.name, k === h.roof.id)), 'rooms kit')
};
function openings(cat, word) {
  const f = found(), mine = f?.t === 'op' && Build[cat][f.o.id]; let s = mine ? field('Tap a style to', seg('adding', [['', `Change this ${word}`], ['1', `Add a ${word}`]], adding ? '1' : '')) : `<p>Tap one to add it${outside() ? ' to the front of the house' : ''}, then drag it along the wall.</p>`;
  if (mine && cat === 'WINDOWS' && f.o.side.length === 1) s += field('Curtains and blinds', chips('dress', Object.entries(Build.DRESS), f.o.dress || 'none') + ((f.o.dress || 'none') === 'none' ? '' : `<div class="sw">${Build.CLOTH.map((c, i) => `<button data-cloth="${c}" aria-label="Fabric colour ${i + 1}" aria-pressed="${c === (f.o.dc || Build.CLOTH[0])}"><i style="background:${c}"></i></button>`).join('')}</div>`));
  return s + tiles(Object.values(Build[cat]).map(o => tile('open', o.id, thumb('o' + o.id, () => Build.openSvg(o.id)), o.name, mine && f.o.id === o.id)));
}
function things(t) {
  const gs = SETS[t][+outside()], g = gs.includes(set[t]) ? set[t] : gs[0], all = Object.values(A).filter(a => a.group === g && (g !== 'Lights' || !!a.garden === outside()));
  return (gs.length > 1 ? chips('set', gs.map(x => [x, SHORT[x] || x]), g, 'sets') : '') + (g === 'Stairs' && lvl() === h.floors - 1 && !outside() ? '<p>This is the top floor, so these stairs lead up to the roof.</p>' : '') + tiles(all.map(a => tile('add', a.id, thumb('i' + a.id, () => { const b = Home.bounds(a.id), m = 26; return `<svg viewBox="${b[0] + m} ${b[1] + m} ${b[2] - 2 * m} ${b[3] - 2 * m}">${Home.asset(a.id)}</svg>`; }), a.name)));
}
function panel(top) {
  $('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${k === tab}" aria-controls="opts" tabindex="${k === tab ? 0 : -1}">${n}</button>`).join('');
  const y = $('opts').scrollTop, was = document.activeElement?.closest?.('#opts button'), key = was && Object.entries(was.dataset)[0]; $('opts').setAttribute('aria-labelledby', 'tab-' + tab);
  $('opts').innerHTML = view === 'all' && tab !== 'roof' ? '<p>Tap a floor to step into it and decorate it.</p>' + chips('view', NAMES.slice(0, h.floors).map((n, i) => [i, n])) : PANELS[tab]();
  $('opts').scrollTop = top ? 0 : y; if (key) [...$('opts').querySelectorAll(`[data-${key[0]}]`)].find(b => b.dataset[key[0]] === key[1])?.focus({ preventScroll: true });
}

/* ---- actions ---- */
function go(v) { view = v; sel = null; room = 0; adding = false; if (v !== 'out' && tab === 'roof') tab = 'rooms'; panel(true); paint(); fit(); }
function openTab(t) { tab = t; sel = null; adding = false; if (t === 'roof' && !outside()) { view = 'out'; paint(); fit(); } panel(true); paint(); $('tab-' + t).scrollIntoView({ inline: 'center', block: 'nearest' }); }
const eachRoom = f => { if (reach === 'house') h.levels.forEach(l => l.rooms.forEach(f)); else if (reach === 'floor') L().rooms.forEach(f); else f(L().rooms[room]); };
function setWall(id, c) { change(() => { const w = { id, c: c || Build.WALLS[id].colors[0] }; if (outside()) h.ext = w; else eachRoom(r => { r.L = { ...w }; r.R = { ...w }; }); }); panel(); }
function freeSpot(o, k) { const s = Build.spec(o), l = h.levels[k], r = rooms()[room], tryAt = (side, a, b) => { const m = (a + b - s.w) / 2, n = Math.ceil((b - a) / .5); for (let i = 0; i <= n; i++) for (const q of [1, -1]) { const u = Math.round((m + q * i * .25) * 4) / 4; if (u < a + .1 || u + s.w > b - .1) continue; o.side = side; o.u = u; if (!l.openings.some(p => clash(o, p))) return true; } return false; }; return outside() ? tryAt('FL', 0, h.w) || tryAt('FR', 0, h.d) : (!r[1] && tryAt('R', r[0], r[2])) || (!r[0] && tryAt('L', r[1], r[3])) || tryAt('R', 0, h.w) || tryAt('L', 0, h.d); }
function openStyle(id) {
  const f = found(), s = Build.spec({ id }), door = Build.isDoor({ id }), same = f?.t === 'op' && Build.isDoor(f.o) === door && !adding; let bad = false;
  change(() => {
    if (same) { const t = { ...f.o, id, c: s.colors.includes(f.o.c) ? f.o.c : s.colors[0], z: s.z }; if (!s.state) t.on = undefined; t.u = num(t.u + (Build.spec(f.o).w - s.w) / 2, .1, wide(t.side) - s.w - .1); if (f.l.openings.some(q => q !== f.o && clash(t, q))) bad = true; else Object.assign(f.o, t); return; }
    const k = outside() ? (f?.t === 'op' ? h.levels.indexOf(f.l) : 0) : view, ks = outside() ? [k, ...h.levels.keys()].filter(q => q < h.floors) : [k], o = { uid: House.uid(), id, c: s.colors[0], z: s.z, dress: 'none', dc: Build.CLOTH[0] };
    const spot = ks.find(q => freeSpot(o, q)); if (spot === undefined) { bad = true; return; } h.levels[spot].openings.push(o); sel = { t: 'op', id: o.uid }; adding = false; paint();
  });
  if (bad) toast(same ? 'That one is too wide for this spot' : 'There is no free wall left for this'); panel();
}
function add(id) {
  const a = A[id], r = rooms()[room], o = { uid: House.uid(), id, c: a.colors[0] };
  if (onWall(o)) { o.side = r[1] === 0 ? 'R' : 'L'; const s = o.side === 'R' ? [r[0], r[2]] : [r[1], r[3]]; o.u = num((s[0] + s[1] - a.w) / 2, 0, wide(o.side) - a.w); o.z = a.z ?? 150; }
  else { o.flip = 0; o.back = 0; if (outside()) Object.assign(o, House.onLawn(h, { ...o, x: h.w * .45, y: h.d + 1.5 })); else { o.x = num(snap((r[0] + r[2] - a.w) / 2), 0, h.w - a.w); o.y = num(snap((r[1] + r[3] - a.d) / 2), 0, h.d - a.d); } for (let n = 0; n < 12 && list().some(q => !onWall(q) && !A[q.id].flat && !!A[q.id].air === !!a.air && !a.flat && Math.abs(q.x - o.x) < .3 && Math.abs(q.y - o.y) < .3); n++) { o.x = num(o.x + .5, 0, (outside() ? h.w + LAWN : h.w) - a.w); if (n % 4 === 3) o.y = num(o.y + .5, 0, (outside() ? h.d + LAWN : h.d) - a.d); } }
  sel = { t: 'item', id: o.uid }; change(() => list().push(o));
}
const snap = (v, k = .25) => Math.round(v / k) * k;
function act(k) {
  const f = found(); if (!f) return; const { o } = f, a = f.t === 'item' && A[o.id];
  if (k === 'done') { sel = null; adding = false; panel(); return paint(); }
  if (k === 'state') change(() => { o.on = f.t === 'op' ? !o.on : !House.lit(o, night); });
  if (k === 'turn') change(() => { if (onWall(o)) { o.side = o.side === 'R' ? 'L' : 'R'; o.u = num(o.u, 0, wide(o.side) - a.w); return; } const [w, d] = size(o); if (o.flip && (a.turn || a.person)) o.back = o.back ? 0 : 1; o.flip = o.flip ? 0 : 1; const [p, q] = size(o); place(o, snap(o.x + (w - p) / 2, .125), snap(o.y + (d - q) / 2, .125)); });
  if (k === 'remove') { change(() => { const l = f.t === 'op' ? f.l.openings : list(); l.splice(l.indexOf(o), 1); sel = null; }); panel(); }
  if (k === 'copy') { const n = { ...o, uid: House.uid() }; if (f.t === 'op') { if (!freeSpot(n, h.levels.indexOf(f.l))) return toast('There is no free wall left for this'); change(() => { f.l.openings.push(n); sel = { t: 'op', id: n.uid }; }); panel(); } else change(() => { if (onWall(n)) n.u = num(n.u + a.w + .2, 0, wide(n.side) - a.w); else place(n, n.x + .5, n.y + .5); list().push(n); sel = { t: 'item', id: n.uid }; }); }
}
function place(o, x, y) { if (outside()) return Object.assign(o, House.onLawn(h, { ...o, x, y })); const [w, d] = size(o); o.x = num(x, 0, h.w - w); o.y = num(y, 0, h.d - d); }
/* a spot on the walls under the pointer: which wall, how far along, how high */
function onWalls([px, py]) {
  if (!outside()) { const side = px >= 600 ? 'R' : 'L', u = Math.abs(px - 600) / 70; return { side, u, z: 330 + 35 * u - py, k: view }; }
  const cx = 600 + (h.w - h.d) * 70, side = px < cx ? 'FL' : 'FR', u = side === 'FL' ? (px - 600) / 70 + h.d : h.w - (px - 600) / 70, z = 330 + (u + (side === 'FL' ? h.d : h.w)) * 35 - py, k = num(Math.floor((z + 24) / RISE), 0, h.floors - 1); return { side, u, z: z - k * RISE, k };
}

/* ---- pointer: tap to choose, drag to move, drag the background to look around ---- */
const st = $('stage'), pts = new Map(); let down = null, drag = null, due = false;
const hit = e => { const t = e.target, q = s => t.closest(`[data-${s}]`)?.dataset[s]; return { all: q('open'), uid: q('uid'), op: q('op'), wall: q('wall'), floor: q('floor'), ext: q('ext'), roof: q('roof'), ground: q('ground'), grip: q('grip') }; };
st.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), e.clientX, e.clientY); }, { passive: false });
st.addEventListener('pointerdown', e => { document.activeElement?.blur?.(); down = pts.size ? null : { x: e.clientX, y: e.clientY, p: at(e), h: hit(e), mouse: e.pointerType === 'mouse' }; drag = null; st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
st.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const p = [e.clientX, e.clientY], q = [...pts].find(k => k[0] !== e.pointerId)?.[1], b = box(), f = q ? 2 : 1; pts.set(e.pointerId, p);
  if (down && !drag && Math.hypot(p[0] - down.x, p[1] - down.y) > 6) { const id = down.h.uid || down.h.op; if (sizing() && (down.h.grip || down.h.floor !== undefined)) grabFloor(down); else if (id && down.h.all === undefined && (down.mouse || sel?.id === id)) grab(down); if (!drag) down = null; }
  if (drag) { drag.to = at(e); if (!due) { due = true; requestAnimationFrame(() => { due = false; if (drag) pull(); }); } return; }
  if (down) return;
  if (q) zoom(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  cam.x = Math.max(b[0], Math.min(b[0] + b[2], cam.x - (p[0] - o[0]) / cam.s / f)); cam.y = Math.max(b[1], Math.min(b[1] + b[3], cam.y - (p[1] - o[1]) / cam.s / f)); look();
});
for (const t of ['pointerup', 'pointercancel']) st.addEventListener(t, e => { pts.delete(e.pointerId); if (drag) { if (drag.to) pull(); const { was, size, gone } = drag; drag = null; if (was !== JSON.stringify(h)) { past.push(was); next = []; keep(); } panel(); paint(); if (size) { fit(); if (gone) toast(gone === 1 ? 'One window or door no longer fitted, so it was removed' : `${gone} windows or doors no longer fitted, so they were removed`); } } else if (t === 'pointerup' && down) tap(down.h); down = null; });
function grab(d) {
  sel = d.h.uid ? { t: 'item', id: d.h.uid } : { t: 'op', id: d.h.op }; const f = found(); if (!f) return; const { o } = f, wall = f.t === 'op' || onWall(o), w = wall && onWalls(d.p);
  drag = { f, wall, p: d.p, x: o.x, y: o.y, was: JSON.stringify(h), du: wall && w.side === o.side ? o.u - w.u : 0, dz: wall && w.side === o.side ? o.z - w.z : 0 };
  if (!wall && A[o.id].stairs === undefined && !outside()) { const kids = list().filter(i => House.base(i, list().filter(q => !onWall(q) && !A[q.id].air && !A[q.id].flat)) === o); drag.kids = kids.map(i => [i, i.x - o.x, i.y - o.y]); } if (f.t === 'op') { tab = Build.isDoor(o) ? 'doors' : 'windows'; adding = false; }
}
/* resizing: the pointer takes hold of the edges closest to it, and they snap to whole floor boxes */
const tileAt = ([x, y]) => { const a = (x - 600) / 70, b = (y - 330) / 35; return [(a + b) / 2, (b - a) / 2]; };
const near = (es, v) => es.reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a)[1];
function grabFloor(d) {
  if (!d.h.grip) room = parseInt(d.h.floor); const t = tileAt(d.p), e = edges(rooms()[room]), [kx, ky] = d.h.grip ? d.h.grip.split(',') : [near(e.x, t[0]), near(e.y, t[1])], v = k => k ? h[k] ?? L()[k] : 0;
  drag = { size: true, p: d.p, kx, ky, x: v(kx), y: v(ky), cur: '', was: JSON.stringify(h) };
}
function pullFloor() {
  const { p, to, kx, ky } = drag, a = (to[0] - p[0]) / 70, b = (to[1] - p[1]) / 35, step = (v, by) => Math.abs(by) < .4 ? v : Math.round(v + by), nx = step(drag.x, (a + b) / 2), ny = step(drag.y, (b - a) / 2);
  const key = nx + '|' + ny; if (key === drag.cur) return; drag.cur = key; h = JSON.parse(drag.was);
  const old = h.levels.map(l => House.rects(l, h.w, h.d)), l = L(), cut = { side: 'x', front: 'y', three: 'xy', four: 'xy' }[l.layout] || '', set = (k, v) => { if (k === 'w') h.w = num(v, Math.max(W0, cut.includes('x') ? l.sx + MIN : 0), W1); if (k === 'd') h.d = num(v, Math.max(D0, cut.includes('y') ? l.sy + MIN : 0), D1); if (k === 'sx') l.sx = num(v, MIN, h.w - MIN); if (k === 'sy') l.sy = num(v, MIN, h.d - MIN); };
  set(kx, nx); set(ky, ny); for (const q of h.levels) { q.sx = num(q.sx, MIN, h.w - MIN); q.sy = num(q.sy, MIN, h.d - MIN); }
  h.levels.forEach((q, i) => follow(q, old[i], House.rects(q, h.w, h.d))); const count = () => h.levels.reduce((n, q) => n + q.openings.length, 0), n = count(); tidy(h); drag.gone = n - count(); paint(); const r = rooms()[room], t = $('opts').querySelectorAll('.now span'); if (t[1]) { t[0].textContent = sizeOf(r); t[1].textContent = `${sqft(r).toLocaleString('en')} sq ft`; }
}
/* furniture stays in its room when the walls come closer; small things stay on their tables */
function follow(l, from, to) {
  const m = .2, into = (v, len, a, b) => num(v, a, Math.max(a, b - len)), floor = l.items.filter(i => !onWall(i) && !A[i.id].air && !A[i.id].flat), kids = new Map(l.items.map(i => [i, onWall(i) ? null : House.base(i, floor)])), shift = new Map();
  for (const i of [...l.items, ...l.openings]) {
    const s = i.x === undefined ? null : size(i);
    if (!s) { const len = (Build.spec(i) || A[i.id]).w, k = i.side === 'R' ? 0 : i.side === 'L' ? 1 : -1, n = k < 0 ? -1 : from.findIndex(r => !r[1 - k] && i.u >= r[k] - m && i.u + len <= r[k + 2] + m); if (n >= 0) i.u = into(i.u, len, to[n][k], to[n][k + 2]); continue; }
    if (kids.get(i)) continue; const n = from.findIndex(r => i.x >= r[0] - m && i.y >= r[1] - m && i.x + s[0] <= r[2] + m && i.y + s[1] <= r[3] + m); if (n < 0) continue;
    const x = into(i.x, s[0], to[n][0], to[n][2]), y = into(i.y, s[1], to[n][1], to[n][3]); shift.set(i, [x - i.x, y - i.y]); i.x = x; i.y = y;
  }
  for (const [i, b] of kids) if (b && shift.get(b)) { i.x += shift.get(b)[0]; i.y += shift.get(b)[1]; }
}
function pull() {
  if (drag.size) return drag.to && pullFloor();
  const { f, wall, p, to } = drag, { o } = f; if (!to) return;
  if (!wall) { const a = (to[0] - p[0]) / 70, b = (to[1] - p[1]) / 35, k = A[o.id].small ? .0625 : .125; place(o, snap(drag.x + (a + b) / 2, k), snap(drag.y + (b - a) / 2, k)); (drag.kids || []).forEach(q => { q[0].x = o.x + q[1]; q[0].y = o.y + q[2]; }); return paint(); }
  const t = onWalls(to), s = f.t === 'op' ? Build.spec(o) : A[o.id], n = { ...o, side: t.side, u: num(snap(t.u + (t.side === o.side ? drag.du : -s.w / 2), .125), f.t === 'op' ? .1 : 0, wide(t.side) - s.w - (f.t === 'op' ? .1 : 0)) }, z = t.z + drag.dz;
  if (f.t === 'item') { n.z = num(snap(z, 5), 15, Math.max(290 - s.h, s.z ?? 0)); Object.assign(o, n); return paint(); }
  n.z = Build.isDoor(o) ? 0 : num(snap(z, 5), 30, 286 - s.h); const l = h.levels[t.k]; if (l.openings.some(q => q !== o && clash(n, q))) return;
  if (n.side !== o.side) { drag.du = -s.w / 2; } if (l !== f.l) { f.l.openings.splice(f.l.openings.indexOf(o), 1); l.openings.push(o); f.l = l; } Object.assign(o, n); paint();
}
function tap(k) {
  if (k.all !== undefined) return go(+k.all);
  if (k.uid) { sel = { t: 'item', id: k.uid }; const g = A[found()?.o.id]?.group, i = +outside(), t = Object.keys(SETS).find(t => SETS[t][i].includes(g)); if (t) { const same = tab === t && set[t] === g; tab = t; set[t] = g; panel(!same); } return paint(); }
  if (k.op) { sel = { t: 'op', id: k.op }; const f = found(), t = f && Build.isDoor(f.o) ? 'doors' : 'windows', same = tab === t; tab = t; adding = false; panel(!same); return paint(); }
  sel = null; const r = k.wall ?? k.floor; if (r !== undefined) room = parseInt(r);
  const t = k.wall !== undefined || k.ext ? 'walls' : k.floor !== undefined || k.ground ? 'floors' : k.roof ? 'roof' : tab, same = tab === t; if (k.wall !== undefined || k.ext || k.roof || !['rooms', 'walls'].includes(tab) || k.ground) tab = SETS[tab] && k.floor !== undefined ? tab : t; panel(!same); paint();
}

/* ---- controls ---- */
$('levels').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.view; if (v !== undefined) { go(isNaN(v) ? v : +v); $('levels').querySelector('[aria-pressed=true]').focus(); } });
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) openTab(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); openTab(TABS[(TABS.findIndex(t => t[0] === tab) + d + TABS.length) % TABS.length][0]); $('tab-' + tab).focus(); });
$('edit').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.act) return act(d.act); const f = found(); if (f) change(() => { f.o.c = d.c; }); else if (tab === 'walls') setWall(finish().id, d.c); else if (tab === 'roof') { change(() => { h.roof.c = d.c; }); panel(); } });
const DO = {
  view: v => go(+v), layout: v => change(() => { L().layout = v; }), room: v => { room = +v; sel = null; paint(); }, floors: v => { change(() => { h.floors = +v; }); if (typeof view === 'number' && view >= h.floors) go(h.floors - 1); else fit(); },
  size: v => { const [k, s] = v.split(':'); change(() => { h[k] += +s; tidy(h); }); fit(); }, start: v => { change(() => { h = clean(JSON.stringify(House[v]())); sel = null; room = 0; }); if (view === 'all' || view >= h.floors) view = 0; fit(); toast('Tap Undo to bring your old house back'); },
  reach: v => { reach = v; }, wall: v => setWall(v), floor: v => change(() => { if (outside()) h.ground = v; else eachRoom(r => { r.floor = v; }); }), open: openStyle, add, roof: v => change(() => { h.roof.id = v; }),
  adding: v => { adding = !!v; }, dress: v => change(() => { found().o.dress = v; }), cloth: v => change(() => { found().o.dc = v; }), set: v => { set[tab] = v; }
};
$('opts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [k, v] = Object.entries(b.dataset)[0] || []; if (!DO[k]) return; DO[k](v); if (k !== 'add') panel(k === 'set'); if (k === 'add') document.querySelectorAll('#opts [data-add]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
let before = null; $('opts').addEventListener('input', e => { const { id, value } = e.target; if (id !== 'sx' && id !== 'sy') return; before ||= JSON.stringify(h); L()[id] = +value; paint(); });
$('opts').addEventListener('change', e => { const { id, value } = e.target; if (id === 'name') { change(() => { L().rooms[room].name = value.replace(/[<>&"]/g, '').trim() || `Room ${room + 1}`; }); panel(); } else if (before) { past.push(before); before = null; next = []; keep(); paint(); } });
$('undo').onclick = () => travel(past, next); $('redo').onclick = () => travel(next, past); $('night').onclick = () => { night = !night; paint(); };
addEventListener('keydown', e => {
  if (e.target.matches('input')) return; const k = e.key.toLowerCase(), f = found(); if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); return e.shiftKey ? travel(next, past) : travel(past, next); } if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); return travel(next, past); } if (!f || e.ctrlKey || e.metaKey) return;
  const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  if (m) { e.preventDefault(); const { o } = f, s = f.t === 'op' ? Build.spec(o) : A[o.id]; change(() => { if (f.t === 'item' && !onWall(o)) return place(o, o.x + m[0] * .25, o.y + m[1] * .25); const n = { ...o, u: num(o.u + m[0] * .25, f.t === 'op' ? .1 : 0, wide(o.side) - s.w - (f.t === 'op' ? .1 : 0)), z: f.t === 'op' && Build.isDoor(o) ? 0 : num(o.z - m[1] * 10, 15, Math.max(286 - s.h, s.z ?? 0)) }; if (f.t === 'item' || !f.l.openings.some(q => q !== o && clash(n, q))) Object.assign(o, n); }); }
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); act('remove'); } else if (k === 'r') act('turn'); else if (k === 'escape') act('done');
});

/* ---- saving ---- */
let saver = null, tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2800); };
const browserSave = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
(window.claude?.use ? use('downloads') : Promise.resolve(browserSave)).then(d => { saver = d; $('save').hidden = !saver; });
$('save').onclick = async () => { const b = box(), s = sel; sel = null; const data = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2]}" height="${b[3]}"><rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="${night ? '#5d6194' : '#a9c9c5'}"/>${draw().replaceAll('class="name"', `text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="46" fill="${night ? '#fdf3e6' : '#3a2c36'}"`)}</svg>`; sel = s; try { await saver.save({ filename: `my-house-${view === 'out' ? 'outside' : view === 'all' ? 'all-floors' : ['ground', 'first', 'second'][view] + '-floor'}${night ? '-evening' : ''}.svg`, data }); toast('Picture saved'); } catch { toast('The picture was not saved'); } };
/* the player's own storage, so that the house is there on their other devices too */
(async () => { const [db, user] = await Promise.all([use('db'), use('user')]), id = db && user && await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/house`), snap = await doc.get(); if (snap.exists) { const g = clean(snap.data().json), flat = x => JSON.stringify(x).replace(/"uid":"\w+"/g, ''); if (flat(g) !== flat(h)) { past.push(JSON.stringify(h)); h = g; sel = null; if (typeof view === 'number' && view >= h.floors) view = 0; try { localStorage.setItem(KEY, JSON.stringify(h)); } catch {} panel(); paint(); fit(); } store = doc; } else if (!snap.metadata?.fromCache) { store = doc; if (past.length) keep(); } })().catch(() => {});
panel(); paint(); fit();
}
