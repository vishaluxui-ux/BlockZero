{
const $ = i => document.getElementById(i), S = Scene, NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)'), { iso } = Room;
const TABS = [['town', 'World'], ['land', 'Buy land'], ['inside', 'Inside'], ['Homes', 'Homes'], ['Buildings', 'Places'], ['Nature', 'Nature'], ['Devotional', 'Devotional'], ['Streets', 'Streets'], ['Estate', 'Real estate']];
const GROUPS = { Homes: ['Homes'], Buildings: ['Services', 'Buildings'], Nature: ['Nature'], Devotional: ['Devotional'], Streets: ['Streets', 'Vehicles', 'Roads'], Estate: ['Land for sale', 'Land uses', 'Signs and fences', 'Building site'] }, all = Object.values(Town.A);
/* one entry per kind of place, homes and landmarks first come first served */
const PLACES = [...S.LOTS, ...S.SPOTS].filter((l, i, q) => q.findIndex(k => k[0] === l[0]) === i);
const INSIDE = Places.PLACES, FLOORS = Object.values(Floors.F);
/* inside: the place we are in; near: the place just flown to; floors: the flooring picked for each place */
let tab = 'town', only = null, inside = null, near = null, floors = {}, night = false, paused = false, view = null, home = null;
/* ---- the player's city: coins, districts and land, kept in this browser and, where there is one, in the player's own storage ---- */
const KEY = 'blockzero-city'; let city, picked = null, zone = 0, touched = false, store = null, waiting = 0, busy = false;
try { city = Land.clean(localStorage.getItem(KEY)); } catch { city = Land.cityNew(); } S.setCity(city);
function keep() { touched = true; try { localStorage.setItem(KEY, JSON.stringify(city)); } catch {} clearTimeout(waiting); waiting = setTimeout(push, 900); }
async function push() { if (!store) return; if (busy) { waiting = setTimeout(push, 900); return; } busy = true; try { await store.set({ json: JSON.stringify(city) }); } catch {} busy = false; }
const plotOf = id => Land.plots(city).find(p => p.id === id), coins = n => n.toLocaleString('en'), COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#eec27e" stroke="#4b3832" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#b98a4a" stroke-width="2"/></svg>', price = t => `<span class="price">${COIN}${t}</span>`;

/* one svg per layer, in drawing order: each keeps its own surface, so moving cars do not redraw the buildings */
const G = {}; for (const n of S.ORDER) { const g = document.createElementNS(NS, 'svg'); $('town').append(g); G[n] = g; }
const marks = document.createElementNS(NS, 'svg'); marks.id = 'marks'; $('town').append(marks);
const paint = () => { for (const n of S.ORDER) if (!/^[ckvw]\d$/.test(n)) G[n].innerHTML = S.layer(n, night); cars(); };
const el = () => document.createElementNS(NS, 'g'), carEl = S.CARS.map(el), walkEl = S.WALK.map(el), cache = {};
function cars() { S.CARS.forEach((c, i) => { carEl[i].innerHTML = Town.run(() => S.V[c.kind][1](c.lane.dir < 0), night); }); for (const k in cache) delete cache[k]; }
let frame = 0, lamps = ['r', false];
function move(people) {
  const put = {}; const drop = (y, x, e) => (put[S.slot(y, x)] ||= []).push([x + y, e]);
  S.CARS.forEach((c, i) => {
    const e = carEl[i], y = c.lane.ax === 'y', mid = c.p + c.len / 2, dx = y ? (c.lane.at - c.p) * 70 : (c.p - c.lane.at) * 70, dy = (c.p + c.lane.at) * 35;
    e.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})${y ? ' translate(1200 0) scale(-1 1)' : ''}`); e.setAttribute('opacity', S.edge(c).toFixed(2));
    if (y) drop(mid, c.lane.at + .7, e); else drop(c.lane.at + .7, mid, e);
  });
  S.WALK.forEach((w, i) => {
    const e = walkEl[i], p = iso(w.x, w.y);
    if (people) { const key = `${w.c}${w.d}${(frame + w.k) % 8}`; e.innerHTML = cache[key] ||= Town.run(() => Chibi.render(w.cfg, { dir: w.d > 0 ? 'SE' : 'NW', walk: ((frame + w.k) % 8) / 8 }), night); }
    e.setAttribute('transform', `translate(${(p[0] - 78).toFixed(1)} ${(p[1] - 196.6).toFixed(1)}) scale(.78)`); drop(w.y, w.x, e);
  });
  for (const n in put) { const l = put[n].sort((a, b) => a[0] - b[0]); l.forEach((q, i) => { if (G[n].children[i] !== q[1]) G[n].insertBefore(q[1], G[n].children[i] || null); }); }
  /* the big lamps show the signal for the two long roads */
  const now = S.light(), lamp = now === 'x' ? 'g' : lamps[0] === 'g' || lamps[0] === 'y' && now === '' ? 'y' : 'r';
  if (lamp !== lamps[0] || lamps[1] !== night || people && !frame) { lamps = [lamp, night]; const on = { r: '#e06a5c', y: '#f2c25e', g: '#8fd49b' }, off = { r: '#6e4a4a', y: '#6e6450', g: '#5a6b60' }; $('town').querySelectorAll('[data-lamp]').forEach(e => e.setAttribute('fill', (e.dataset.lamp === lamp ? on : off)[e.dataset.lamp])); }
  if (people) frame++;
}

/* camera */
const area = () => { const W = innerWidth, H = innerHeight, ph = W <= 680, pw = ph ? 0 : W <= 860 ? 348 : 402; return { W, H, w: W - pw, h: ph ? H * .52 : H, ph }; };
const cam = () => { const a = area(); const v = `${view.x - a.w / 2 / view.s} ${view.y - a.h / 2 / view.s} ${a.W / view.s} ${a.H / view.s}`; if (only || inside) $('solo').setAttribute('viewBox', v); else { for (const n in G) G[n].setAttribute('viewBox', v); marks.setAttribute('viewBox', v); marks.style.setProperty('--px', 1 / view.s); marks.classList.toggle('far', view.s < .07); } };
const frameBox = ([x, y, w, h], m = 1) => { const a = area(), top = a.ph ? 10 : 24, bot = a.ph ? 60 : 84, s = Math.min((a.w - 24) / w, (a.h - top - bot) / h) * m; return { x: x + w / 2, y: y + h / 2 + (bot - top) / 2 / s, s }; };
const world = () => [600 - (S.Y1 + .4) * 70, -640, (S.X1 + S.Y1 - S.Y0 + .4) * 70, (S.X1 + S.Y1) * 35 + 1030];
const roomLook = () => ({ night, floor: floors[inside] });
const box = () => inside ? Interiors.bounds(inside) : only ? Town.bounds(only) : world();
function fit() { home = frameBox(box(), only ? .92 : 1); view = { ...home }; cam(); }
function zoom(k, px, py) { const a = area(), s = Math.max(home.s * .7, Math.min(home.s * (only ? 5 : 24), view.s * k)), dx = (px ?? a.w / 2) - a.w / 2, dy = (py ?? a.h / 2) - a.h / 2; view.x += dx / view.s - dx / s; view.y += dy / view.s - dy / s; view.s = s; cam(); }
let fly = 0;
function flyTo(t) { cancelAnimationFrame(fly); if (calm.matches) { view = t; cam(); return; } const f = { ...view }, t0 = performance.now(); const go = n => { const q = Math.min(1, (n - t0) / 650), e = 1 - (1 - q) ** 3; view = { x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e, s: f.s * (t.s / f.s) ** e }; cam(); if (q < 1) fly = requestAnimationFrame(go); }; fly = requestAnimationFrame(go); }
addEventListener('resize', fit);
$('in').onclick = () => zoom(1.5); $('out').onclick = () => zoom(1 / 1.5); $('fit').onclick = () => { home = frameBox(box(), only ? .92 : 1); flyTo({ ...home }); };
const st = $('stage'), pts = new Map(); let tapAt = null;
st.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(fly); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), e.clientX, e.clientY); }, { passive: false });
st.addEventListener('pointerdown', e => { cancelAnimationFrame(fly); tapAt = pts.size ? null : { x: e.clientX, y: e.clientY, t: e.target }; st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
st.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const p = [e.clientX, e.clientY], q = [...pts].find(k => k[0] !== e.pointerId)?.[1], b = box(), f = q ? 2 : 1;
  if (q) zoom(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  view.x = Math.max(b[0], Math.min(b[0] + b[2], view.x - (p[0] - o[0]) / view.s / f)); view.y = Math.max(b[1], Math.min(b[1] + b[3], view.y - (p[1] - o[1]) / view.s / f)); pts.set(e.pointerId, p); cam();
});
for (const t of ['pointerup', 'pointercancel']) st.addEventListener(t, e => { pts.delete(e.pointerId); if (t === 'pointerup' && tapAt && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) < 7) tapLand(tapAt); tapAt = null; });

/* panel */
/* parts drawn once are reused with the same clip ids, so a copy outside the world gets ids of its own */
let copies = 0; const own = s => { const k = 'c' + (++copies) + '-'; return s.replace(/(id="|url\(#)/g, (m, a, i) => a === 'id="' && s[i - 1] !== ' ' ? m : a + k); };
const floorOf = () => inside && (floors[inside] || INSIDE[inside].shell.flooring);
const thumb = a => `<button data-id="${a.id}" aria-pressed="${only === a.id}">${own(Town.svg(a.id))}${a.name}</button>`;
function panel(keep) {
  const y = $('opts').scrollTop;
  $('tabs').innerHTML = TABS.map(t => `<button role="tab" id="tab-${t[0]}" aria-controls="opts" data-tab="${t[0]}" aria-selected="${t[0] === tab}" tabindex="${t[0] === tab ? 0 : -1}">${t[1]}</button>`).join('');
  $('opts').setAttribute('aria-labelledby', 'tab-' + tab);
  $('opts').innerHTML = tab === 'inside' ? `<fieldset><legend>Step inside</legend><div class="tiles kit">${Object.keys(INSIDE).map(k => `<button data-in="${k}" aria-pressed="${k === inside}">${own(Interiors.svg(k, { floor: floors[k] }))}${INSIDE[k].name}</button>`).join('')}</div></fieldset><fieldset><legend>Flooring</legend><div class="tiles kit floors">${FLOORS.map(f => `<button data-floor="${f.id}" aria-pressed="${f.id === floorOf()}">${own(Floors.svg(f.id))}${f.name}</button>`).join('')}</div></fieldset>`
    : tab === 'land' ? landPanel()
    : tab === 'town' ? `<fieldset><legend>Visit a place</legend><div class="tiles kit">${PLACES.map(l => `<button data-go="${l[0]}">${own(Town.svg(l[0]))}${Town.A[l[0]].name}</button>`).join('')}</div></fieldset>`
    : GROUPS[tab].map(g => `<fieldset><legend>${g}</legend><div class="tiles kit">${all.filter(a => a.group === g).map(thumb).join('')}</div></fieldset>`).join('');
  $('opts').scrollTop = keep ? y : 0;
}
function solo() { $('solo').innerHTML = inside ? own(Interiors.room(inside, roomLook())) : only ? own(Town.asset(only, { night })) : ''; }
/* ---- buying land ---- */
/* the plot under a point of the screen, the nearest one first; buildings are hit by their height too */
function plotAt(x, y) {
  const a = area(), px = view.x + (x - a.w / 2) / view.s, py = view.y + (y - a.h / 2) / view.s;
  return Land.plots(city).sort((p, q) => q.x + q.w + q.y + q.d - p.x - p.w - p.y - p.d).find(p => { const u = p.use && Town.A[p.use], w = u ? u.w : p.w, d = u ? u.d : p.d, x0 = p.x + (p.w - w) / 2, y0 = p.y + (p.d - d) / 2; for (let z = 0; z <= (u ? u.h * .8 : 0); z += 20) { const b = (px - 600) / 70, c = (py + z - 330) / 35, i = (b + c) / 2, j = (c - b) / 2; if (i >= x0 && i <= x0 + w && j >= y0 && j <= y0 + d) return true; } const b = (px - 600) / 70, c = (py - 330) / 35, i = (b + c) / 2, j = (c - b) / 2; return i >= p.x && i <= p.x + p.w && j >= p.y && j <= p.y + p.d; });
}
function tapLand(t) {
  if (only || inside) return; const d = t.t.closest?.('[data-plot],[data-grow]')?.dataset; if (d?.grow) return expand();
  const p = d ? plotOf(d.plot) : view.s > .05 && plotAt(t.x, t.y); if (p) pick(p.id); else if (picked) pick(null);
}
function pick(id) { picked = id; const p = id && plotOf(id); if (p) { zone = p.zone; tab = 'land'; near = INSIDE[p.use] ? p.use : null; } else near = null; door(); panel(); mark(); $('tab-land').scrollIntoView({ inline: 'center', block: 'nearest' }); }
const plotBox = p => { const h = p.use ? Town.A[p.use].h : 160; return [600 + (p.x - p.y - p.d) * 70 - 60, 330 + (p.x + p.y) * 35 - h - 60, (p.w + p.d) * 70 + 120, (p.w + p.d) * 35 + h + 120]; };
const zoneBox = z => { const x = Land.X0 + z * Land.ZW; return [600 + (x - 34) * 70, 330 + x * 35 - 420, (Land.ZW + 34) * 70, (Land.ZW + 34) * 35 + 520]; };
/* price tags and the outline of the chosen plot, over the map */
function mark() {
  $('who').textContent = tab === 'land' ? picked ? plotOf(picked).name : 'Land for sale' : inside ? INSIDE[inside].name + ', inside' : only ? Town.A[only].name : 'World preview';
  if (tab !== 'land') { marks.innerHTML = ''; return; } const pin = (x, y, z, s, w, cls, data, left = -w / 2) => { const p = iso(x, y, z); return `<g class="pin ${cls}" ${data} transform="translate(${p[0]} ${p[1]})"><g class="px"><path d="M-7 0L0 9L7 0Z"/><rect x="${left}" y="-30" width="${w}" height="31" rx="12"/><text x="${left + w / 2}" y="-9">${s}</text></g></g>`; };
  marks.innerHTML = Land.plots(city).map(p => { const on = p.id === picked, r = [[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.d], [p.x, p.y + p.d]].map(q => iso(...q).join(' ')).join('L'); return (on ? `<path class="ring" d="M${r}Z"/>` : '') + (p.use ? '' : pin(p.x + p.w * .66, p.y + p.d * .3, 0, p.own ? 'Yours' : coins(p.price), p.own ? 62 : p.price > 99999 ? 82 : 74, (p.own ? 'own' : '') + (on ? ' on' : ''), `data-plot="${p.id}"`)); }).join('') + (Land.growCost(city) ? pin(S.X1 + .6, 17, 0, '+ Expand city', 130, 'more', 'data-grow="1"', -112) : '');
}
const repaint = p => { G[p.row + 'R'].querySelector('.land').innerHTML = S.layer(p.row + 'N', night); };
function landPanel() {
  const p = picked && plotOf(picked), all = Land.plots(city), here = all.filter(q => q.zone === zone), mine = all.filter(q => q.own), next = Land.growCost(city), act = (k, t, cls = '') => `<button class="wide ${cls}" data-act="${k}">${t}</button>`;
  const tile = q => `<button data-pick="${q.id}">${own(q.use ? Town.svg(q.use) : Town.svg(q.own ? 'land-owned' : 'land-' + q.kind))}${q.use ? Town.A[q.use].name : q.name}<span class="cost">${q.own ? q.use ? 'Built' : 'Yours, empty' : price(coins(q.price))}</span></button>`;
  let s = `<div class="purse">${COIN}<b>${coins(city.coins)}</b><span>${mine.length === 1 ? '1 plot owned' : mine.length + ' plots owned'}</span></div>`;
  if (p) {
    s += `<div class="deed"><b>${p.use ? Town.A[p.use].name : p.name}</b><span>${p.sq.toLocaleString('en')} sq ft</span><i>${Land.NAMES[p.zone]}${p.use ? ', ' + p.name.toLowerCase() : ''}</i><span>${p.size}</span></div>`;
    if (!p.own) s += act('buy', `Buy this land for ${price(coins(p.price))}`, 'main') + act('all', 'See all land') + `<fieldset><legend>What fits here</legend><div class="tiles kit look">${Land.choices(p).map(a => `<div>${own(Town.svg(a.id))}${a.name}</div>`).join('')}</div></fieldset>`;
    else if (p.use) s += (INSIDE[p.use] ? act('inside', 'Step inside', 'main') : '') + act('clear', `Remove it and get back ${price(coins(Land.buildCost(p.use)))}`) + act('all', 'See all land');
    else s += `<fieldset><legend>Build on your land</legend><div class="tiles kit">${Land.choices(p).map(a => `<button data-build="${a.id}">${own(Town.svg(a.id))}${a.name}<span class="cost">${price(coins(Land.buildCost(a.id)))}</span></button>`).join('')}</div></fieldset>` + act('sell', `Sell this land for ${price(coins(p.price))}`) + act('all', 'See all land');
    return s;
  }
  const list = (t, l) => l.length ? `<fieldset><legend>${t}</legend><div class="tiles kit">${l.map(tile).join('')}</div></fieldset>` : '';
  return s + '<p>Tap a plot on the map or in the list. Buy it, then choose what to build there.</p>' + (city.zones > 1 ? `<fieldset><legend>District</legend><div class="chips">${Land.NAMES.slice(0, city.zones).map((n, i) => `<button data-zone="${i}" aria-pressed="${i === zone}">${n}</button>`).join('')}</div></fieldset>` : '')
    + (next ? act('grow', `Expand the city: open ${Land.NAMES[city.zones]} for ${price(coins(next))}`, 'main') : '<p>Every district is open. The city is as big as it can be for now.</p>') + list('For sale in ' + Land.NAMES[zone], here.filter(q => !q.own)) + list('Your land', mine);
}
function expand() { const why = Land.grow(city); if (why) return toast(why); zone = city.zones - 1; picked = null; tab = 'land'; S.setCity(city); keep(); paint(); move(true); panel(); mark(); home = frameBox(box()); flyTo(frameBox(zoneBox(zone))); toast(`${Land.NAMES[zone]} is open`); }
function deal(k, id) {
  const p = plotOf(picked); if (k === 'all') return pick(null); if (k === 'grow') return expand(); if (k === 'inside') return enter(p.use);
  const was = p.use, why = k === 'build' ? Land.build(city, p, id) : Land[k](city, p); if (why) return toast(why); keep(); S.sites.delete(p.id);
  if (k === 'build' && !calm.matches) { S.sites.add(p.id); setTimeout(() => { if (S.sites.delete(p.id)) { repaint(p); } }, 2200); }
  repaint(p); pick(p.id); toast(k === 'buy' ? 'The land is yours' : k === 'sell' ? 'Land sold' : k === 'clear' ? 'The land is empty again' : `Building: ${Town.A[id].name}`);
}
function show(id, room) {
  only = id; inside = room || null; near = null; const out = id || room; $('town').style.display = out ? 'none' : ''; solo();
  $('back').hidden = !out; $('traffic').hidden = !!out; $('save').hidden = !(out && saver); door(); fit(); mark();
  document.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
}
/* the button that goes in and out of a building */
function door() { $('enter').hidden = !(inside || INSIDE[only || near]); $('enter').textContent = inside ? 'Go outside' : 'Step inside'; }
function enter(id) { tab = 'inside'; show(null, id); panel(); }
function openTab(t, focus) {
  picked = null;
  if (t === 'land') { tab = t; if (only || inside) show(null); near = null; door(); panel(); mark(); flyTo(frameBox(zoneBox(zone))); }
  else if (t === 'inside') enter(INSIDE[only || near] ? only || near : 'coffee');
  else { tab = t; panel(); if (t !== 'town') show(all.find(a => a.group === GROUPS[t][0]).id); else { if (only || inside) show(null); mark(); } }
  $('tab-' + tab).scrollIntoView({ inline: 'center', block: 'nearest' });
  if (focus) $('tab-' + t).focus(); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== tab) openTab(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); openTab(TABS[(TABS.findIndex(t => t[0] === tab) + d + TABS.length) % TABS.length][0], true); });
$('opts').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.act || d.build) return deal(d.act || 'build', d.build);
  if (d.pick) { pick(d.pick); return flyTo(frameBox(plotBox(plotOf(d.pick)), .8)); }
  if (d.zone) { zone = +d.zone; panel(true); return flyTo(frameBox(zoneBox(zone))); }
  if (d.id) show(d.id);
  if (d.in) { show(null, d.in); panel(true); $('opts').querySelector(`[data-in="${d.in}"]`).focus({ preventScroll: true }); }
  if (d.floor) { floors[inside] = d.floor; solo(); panel(true); $('opts').querySelector(`[data-floor="${d.floor}"]`).focus({ preventScroll: true }); }
  if (d.go) { near = d.go; door(); const l = PLACES.find(q => q[0] === d.go), b = Town.bounds(d.go); flyTo(frameBox([b[0] + (l[1] - l[2]) * 70, b[1] + (l[1] + l[2]) * 35, b[2], b[3]], .95)); }
});
$('night').onclick = () => { night = !night; $('night').setAttribute('aria-pressed', night); document.body.classList.toggle('night', night); paint(); lamps[1] = null; move(true); solo(); };
$('enter').onclick = () => { if (!inside) return enter(only || near); const id = inside; tab = Object.keys(GROUPS).find(t => GROUPS[t].includes(Town.A[id].group)); show(id); panel(); };
$('traffic').onclick = () => { paused = !paused; $('traffic').textContent = paused ? 'Play' : 'Pause'; };
$('back').onclick = () => openTab('town');
let saver = null, tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };
const browserSave = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
(window.claude?.use ? window.claude.use('downloads') : Promise.resolve(browserSave)).then(d => { saver = d; $('save').hidden = !((only || inside) && saver); }).catch(() => {});
$('save').onclick = async () => { const b = box(), size = [b[2], b[3]], end = night ? '-evening' : ''; try { await saver.save(inside ? { filename: `${inside}-inside${end}.svg`, data: Interiors.svg(inside, { ...roomLook(), size }) } : { filename: `${only}${end}.svg`, data: Town.svg(only, { night, size }) }); toast('SVG saved'); } catch { toast('The file was not saved'); } };

/* the player's own storage, so that the city is there on their other devices too */
const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
(async () => { const [db, user] = await Promise.all([use('db'), use('user')]), id = db && user && await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/city`), snap = await doc.get(); if (snap.exists) { store = doc; if (touched) return push(); const c = Land.clean(snap.data().json); if (JSON.stringify(c) !== JSON.stringify(city)) { city = c; zone = 0; picked = null; S.setCity(city); try { localStorage.setItem(KEY, JSON.stringify(city)); } catch {} paint(); move(true); panel(true); mark(); if (!only && !inside && tab === 'town') fit(); } } else if (!snap.metadata?.fromCache) { store = doc; if (touched) push(); } })().catch(() => {});

paused = calm.matches; if (paused) $('traffic').textContent = 'Play';
for (let i = 0; i < 40; i++) S.step(.1);
paint(); panel(); move(true); show(null);
let last = performance.now(), walkT = 0, drawT = 0;
const loop = n => { const dt = Math.min(.1, (n - last) / 1000); last = n; if (!paused && !only && !inside && !document.hidden) { S.step(dt); walkT += dt; drawT += dt; if (drawT > .03) { const w = walkT > .11; if (w) walkT = 0; drawT = 0; move(w); } } requestAnimationFrame(loop); };
requestAnimationFrame(loop);
}
