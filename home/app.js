{
const $ = i => document.getElementById(i), H = Home.A, all = Object.values(H), calm = matchMedia('(prefers-reduced-motion:reduce)');
const TABS = [['rooms', 'Rooms'], ['kitchen', 'Kitchen'], ['screens', 'TV'], ['utility', 'Utility'], ['furniture', 'Furniture']];
const GROUPS = { kitchen: ['Kitchen', 'Small appliances'], screens: ['TV and electronics'], utility: ['Laundry and cleaning', 'Cooling and heating', 'Bathroom'], furniture: ['Sofas and chairs', 'Tables', 'Beds and storage', 'Lights and decor'] };
let tab = 'rooms', room = 'kitchen', only = null, night = false, view = null, home = null;
/* what the player picked for each item: colour, switched on, turned round */
const look = {}; const L = id => look[id] ||= { c: H[id].colors[0], on: false, back: false };

const area = () => { const W = innerWidth, h = innerHeight, ph = W <= 680; return { W, H: h, w: W - (ph ? 0 : W <= 860 ? 348 : 402), h: ph ? h * .52 : h, ph }; };
const cam = () => { const a = area(); $('stage').setAttribute('viewBox', `${view.x - a.w / 2 / view.s} ${view.y - a.h / 2 / view.s} ${a.W / view.s} ${a.H / view.s}`); };
const box = () => only ? Home.bounds(only) : Interiors.bounds(room);
const frame = () => { const a = area(), [x, y, w, h] = box(), top = a.ph ? (only ? 56 : 10) : 30, bot = (a.ph ? 60 : 84) + (only ? 54 : 0), s = Math.min((a.w - 24) / w, (a.h - top - bot) / h, 3.4) * (only ? .94 : 1); return { x: x + w / 2, y: y + h / 2 + (bot - top) / 2 / s, s }; };
function fit() { home = frame(); view = { ...home }; cam(); }
function zoom(k, px, py) { const a = area(), s = Math.max(home.s * .6, Math.min(home.s * 6, view.s * k)), dx = (px ?? a.w / 2) - a.w / 2, dy = (py ?? a.h / 2) - a.h / 2; view.x += dx / view.s - dx / s; view.y += dy / view.s - dy / s; view.s = s; cam(); }
addEventListener('resize', fit);
$('in').onclick = () => zoom(1.4); $('out').onclick = () => zoom(1 / 1.4); $('fit').onclick = fit;
const st = $('stage'), pts = new Map(); let down = null;
st.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), e.clientX, e.clientY); }, { passive: false });
st.addEventListener('pointerdown', e => { down = pts.size ? null : { x: e.clientX, y: e.clientY, id: e.target.closest('[data-item]')?.dataset.item }; st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
st.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const p = [e.clientX, e.clientY], q = [...pts].find(k => k[0] !== e.pointerId)?.[1], b = box(), f = q ? 2 : 1;
  if (down && Math.hypot(p[0] - down.x, p[1] - down.y) > 6) down = null;
  if (q) zoom(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  view.x = Math.max(b[0], Math.min(b[0] + b[2], view.x - (p[0] - o[0]) / view.s / f)); view.y = Math.max(b[1], Math.min(b[1] + b[3], view.y - (p[1] - o[1]) / view.s / f)); pts.set(e.pointerId, p); cam();
});
for (const t of ['pointerup', 'pointercancel']) st.addEventListener(t, e => { pts.delete(e.pointerId); if (t === 'pointerup' && down?.id && !only) open(down.id); down = null; });

function paint() {
  $('stage').innerHTML = only ? Home.asset(only, { ...L(only), night }) : Interiors.room(room, { night });
  const a = only && H[only]; $('who').textContent = a ? a.name : Interiors.ROOMS[room].name; $('back').hidden = !a; $('save').hidden = !saver;
  $('state').hidden = !(a && a.state); if (a && a.state) { $('state').textContent = a.state[+L(only).on]; $('state').setAttribute('aria-pressed', L(only).on); }
  $('turn').hidden = !(a && a.turn); if (a) $('turn').setAttribute('aria-pressed', L(only).back);
  $('colors').hidden = !a || a.colors.length < 2; const at = [...$('colors').children].indexOf(document.activeElement); if (a) $('colors').innerHTML = a.colors.map((c, i) => `<button data-c="${c}" aria-label="Colour ${i + 1}" aria-pressed="${c === L(only).c}"><i style="background:${c}"></i></button>`).join(''); if (at >= 0) $('colors').children[at]?.focus();
  document.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === only)); document.querySelectorAll('[data-room]').forEach(b => b.setAttribute('aria-pressed', b.dataset.room === room));
}
function panel() {
  $('tabs').innerHTML = TABS.map(t => `<button role="tab" id="tab-${t[0]}" aria-controls="opts" data-tab="${t[0]}" aria-selected="${t[0] === tab}" tabindex="${t[0] === tab ? 0 : -1}">${t[1]}</button>`).join('');
  $('opts').setAttribute('aria-labelledby', 'tab-' + tab); $('opts').scrollTop = 0;
  $('opts').innerHTML = tab === 'rooms' ? `<fieldset><legend>Furnished rooms</legend><div class="tiles kit rooms">${Object.entries(Interiors.ROOMS).map(([k, r]) => `<button data-room="${k}">${Interiors.svg(k)}${r.name}</button>`).join('')}</div></fieldset><p>Tap any item in the room to open it on its own.</p>`
    : GROUPS[tab].map(g => `<fieldset><legend>${g}</legend><div class="tiles kit">${all.filter(a => a.group === g).map(a => `<button data-id="${a.id}">${Home.svg(a.id)}${a.name}</button>`).join('')}</div></fieldset>`).join('');
}
const show = id => { only = id; paint(); fit(); };
function openTab(t, id, focus) { tab = t; panel(); show(t === 'rooms' ? null : id || all.find(a => a.group === GROUPS[t][0]).id); if (focus) $('tab-' + t).focus(); }
function open(id) { openTab(TABS.find(t => GROUPS[t[0]]?.includes(H[id].group))[0], id); document.querySelector(`[data-id="${id}"]`).scrollIntoView({ block: 'center' }); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== tab) openTab(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); openTab(TABS[(TABS.findIndex(t => t[0] === tab) + d + TABS.length) % TABS.length][0], null, true); });
$('opts').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.id) show(d.id); if (d.room) { room = d.room; show(null); } });
$('colors').addEventListener('click', e => { const c = e.target.closest('button')?.dataset.c; if (c) { L(only).c = c; paint(); } });
$('state').onclick = () => { L(only).on = !L(only).on; paint(); }; $('turn').onclick = () => { L(only).back = !L(only).back; paint(); };
$('night').onclick = () => { night = !night; $('night').setAttribute('aria-pressed', night); document.body.classList.toggle('night', night); paint(); };
$('back').onclick = () => openTab('rooms');
let saver = null, tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };
const browserSave = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
(window.claude?.use ? window.claude.use('downloads') : Promise.resolve(browserSave)).then(d => { saver = d; $('save').hidden = !saver; }).catch(() => {});
$('save').onclick = async () => { const b = box(), size = [b[2], b[3]], end = night ? '-evening' : ''; try { await saver.save(only ? { filename: `${only}${L(only).on ? '-on' : ''}${end}.svg`, data: Home.svg(only, { ...L(only), night, size }) } : { filename: `room-${room}${end}.svg`, data: Interiors.svg(room, { night, size }) }); toast('SVG saved'); } catch { toast('The file was not saved'); } };
panel(); show(null);
}
