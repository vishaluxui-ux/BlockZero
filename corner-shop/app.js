{
const $ = i => document.getElementById(i), B = Building, C = Chibi, KEY = 'blockzero-building', calm = matchMedia('(prefers-reduced-motion:reduce)');
let b = { ...B.DEFAULT }, past = [], editing = false, view = null;
const clean = d => {
  const r = { ...B.DEFAULT }; if (!d || typeof d !== 'object') return r;
  if (Object.hasOwn(B.SHOPS, d.shop)) r.shop = d.shop; if (typeof d.sign === 'string') r.sign = d.sign.slice(0, 16);
  if (B.WALLS.includes(d.wall)) r.wall = d.wall; if (B.TRIMS.includes(d.trim)) r.trim = d.trim;
  r.inside = d.inside === true; r.night = d.night === true; return r;
};

/* camera: x, y is the scene point at the middle of the free area, s is pixels per unit */
const area = () => { const W = innerWidth, H = innerHeight, ph = W <= 680, pw = ph ? 0 : W <= 860 ? 348 : 402; return { W, H, w: W - pw, h: ph ? H * .52 : H, ph }; };
function cam() { const a = area(); $('stage').setAttribute('viewBox', `${view.x - a.w / 2 / view.s} ${view.y - a.h / 2 / view.s} ${a.W / view.s} ${a.H / view.s}`); }
function fit() { const a = area(); view = { x: 592, y: 300, s: Math.min((a.w - 16) / 1330, (a.h - (a.ph ? 20 : 40)) / 1530) }; view.y += 34 / view.s; cam(); }
const base = () => { const a = area(); return Math.min(a.w / 1330, a.h / 1450); };
function zoom(k, px, py) { const a = area(), s = Math.max(base() * .7, Math.min(base() * 6, view.s * k)), dx = (px ?? a.w / 2) - a.w / 2, dy = (py ?? a.h / 2) - a.h / 2; view.x += dx / view.s - dx / s; view.y += dy / view.s - dy / s; view.s = s; cam(); }
addEventListener('resize', fit); fit();
$('in').onclick = () => zoom(1.35); $('out').onclick = () => zoom(1 / 1.35); $('fit').onclick = fit;
$('stage').addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006), e.clientX, e.clientY); }, { passive: false });
const pts = new Map();
$('stage').addEventListener('pointerdown', e => { $('stage').setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
$('stage').addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const p = [e.clientX, e.clientY];
  const q = [...pts].find(k => k[0] !== e.pointerId)?.[1];
  if (q) zoom(Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  view.x = Math.max(-100, Math.min(1290, view.x - (p[0] - o[0]) / view.s / (q ? 2 : 1))); view.y = Math.max(-420, Math.min(1000, view.y - (p[1] - o[1]) / view.s / (q ? 2 : 1))); pts.set(e.pointerId, p); cam();
});
for (const t of ['pointerup', 'pointercancel']) $('stage').addEventListener(t, e => pts.delete(e.pointerId));

/* a neighbor strolls round the corner and back, then the next one comes */
const CAST = [6, 2, 0, 4].map(i => C.PRESETS[i]), cache = new Map();
let who = 0, t = 1.4, k = 0; const E1 = 7.9, E2 = E1 + 6.9, SP = .085;
function step() {
  const out = t < E2, d = out ? t : 2 * E2 - t, first = d < E1, x = first ? -.5 + d : 7.4, y = first ? 6.55 : 6.55 - (d - E1);
  const w = { cfg: CAST[who], x, y, dir: first ? (out ? 'SE' : 'NW') : (out ? 'NE' : 'SW') };
  const key = who + w.dir + k; if (!cache.has(key)) cache.set(key, C.render(w.cfg, { dir: w.dir, walk: k / 8 }));
  const p = Room.iso(x, y), z = .78; $('walker').innerHTML = `<g transform="translate(${p[0] - 100 * z} ${p[1] - 252 * z}) scale(${z})">${cache.get(key)}</g>`;
  k = (k + 1) % 8; t += SP; if (t >= 2 * E2) { t = 0; who = (who + 1) % CAST.length; cache.clear(); }
}
step(); setInterval(() => { if (!document.hidden && !calm.matches) step(); }, 110);

$('shops').innerHTML = Object.entries(B.SHOPS).map(([id, s]) => `<button data-shop="${id}">${C.svg({ ...C.PRESETS[s.who], carry: true }, { box: '8 -2 186 176', shadow: false })}${s.label}</button>`).join('');
const sw = (id, key, list, name) => { $(id).innerHTML = list.map((c, i) => `<button data-${key}="${c}" aria-label="${name} color ${i + 1}"><i style="background:${c}"></i></button>`).join(''); };
sw('walls', 'wall', B.WALLS, 'Wall'); sw('trims', 'trim', B.TRIMS, 'Trim');
function draw() {
  const l = B.layers(b); $('back').innerHTML = l.back; $('front').innerHTML = l.front; document.body.classList.toggle('night', b.night);
  $('who').textContent = `${b.sign.trim() || 'Unnamed'}, ${B.SHOPS[b.shop].label.toLowerCase()}`;
  if ($('sign').value !== b.sign) $('sign').value = b.sign;
  for (const k of ['shop', 'wall', 'trim']) document.querySelectorAll(`[data-${k}]`).forEach(e => e.setAttribute('aria-pressed', e.dataset[k] === b[k]));
  $('roof').setAttribute('aria-pressed', b.inside); $('night').setAttribute('aria-pressed', b.night); $('undo').disabled = !past.length;
  try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {}
}
function set(c) { past.push(b); if (past.length > 80) past.shift(); b = { ...b, ...c }; draw(); }
$('opts').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.shop && d.shop !== b.shop) { const s = B.SHOPS[d.shop], own = !Object.values(B.SHOPS).some(q => q.sign === b.sign); set({ shop: d.shop, sign: own ? b.sign : s.sign, wall: s.wall, trim: s.trim }); }
  if (d.wall && d.wall !== b.wall) set({ wall: d.wall }); if (d.trim && d.trim !== b.trim) set({ trim: d.trim });
});
$('sign').addEventListener('input', e => { if (editing) { b = { ...b, sign: e.target.value }; draw(); } else { editing = true; set({ sign: e.target.value }); } });
$('sign').addEventListener('change', () => { editing = false; });
$('roof').onclick = () => set({ inside: !b.inside }); $('night').onclick = () => set({ night: !b.night });
const pick = (a, no) => { const l = a.filter(x => x !== no); return l[Math.floor(Math.random() * l.length)]; };
$('shuffle').onclick = () => set({ wall: pick(B.WALLS, b.wall), trim: pick(B.TRIMS, b.trim) });
$('undo').onclick = () => { if (past.length) { b = past.pop(); editing = false; draw(); } };
let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };
/* outside Claude, save with a normal browser download */
const browserSave = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
(window.claude?.use ? window.claude.use('downloads') : Promise.resolve(browserSave)).then(dl => {
  if (!dl) return; $('save').hidden = false;
  $('save').onclick = async () => { try { await dl.save({ filename: `${b.shop}-building.svg`, data: B.svg(b, { size: [1360, 1500] }) }); toast('SVG saved'); } catch { toast('The file was not saved'); } };
}).catch(() => {});
function start(s) { let v; try { v = JSON.parse(localStorage.getItem(KEY)); } catch {} b = clean(s?.b || v); past = (s?.past || []).map(clean); draw(); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ b, past: past.slice(-20) }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
