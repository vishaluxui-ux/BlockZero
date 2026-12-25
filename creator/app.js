{
const $ = i => document.getElementById(i), C = Chibi, O = C.OPT, KEY = 'blockzero-character';
const DIRS = ['SE', 'NE', 'NW', 'SW'], calm = matchMedia('(prefers-reduced-motion:reduce)');
const TABS = [['cast', 'Cast'], ['face', 'Face'], ['hair', 'Hair'], ['outfit', 'Outfit'], ['extras', 'Extras'], ['story', 'Story']];
let me = { ...C.DEFAULT }, dir = 0, walking = false, tab = 'hair', past = [], next = [], frame = 0, blink = false, breath = 0;

/* saved characters pass through here, so old or odd data can never break the drawing */
function clean(d) {
  const r = { ...C.DEFAULT }; if (!d || typeof d !== 'object') return r;
  for (const k in O) if (O[k].some(o => o[0] === d[k])) r[k] = d[k];
  if (C.SKIN.includes(d.skin)) r.skin = d.skin; if (C.HAIRC.includes(d.hairC)) r.hairC = d.hairC;
  for (const k of ['topC', 'bottomC', 'shoesC', 'hatC', 'bagC']) if (C.CLOTH.includes(d[k])) r[k] = d[k];
  if (typeof d.name === 'string') r.name = d.name.slice(0, 18);
  if (d.age >= 18 && d.age <= 90) r.age = Math.round(d.age);
  if (Array.isArray(d.traits)) r.traits = d.traits.filter(t => C.TRAITS.includes(t)).slice(0, 3);
  r.carry = d.carry !== false; return r;
}

/* stage: keep the character centred in the space the panel leaves free */
$('room').innerHTML = Room.room();
function fit() {
  const W = innerWidth, Hh = innerHeight, phone = W <= 680, pw = phone ? 0 : W <= 860 ? 348 : 402, fw = W - pw, fh = phone ? Hh * .52 : Hh;
  const s = Math.max(phone ? .62 : .5, Math.min(phone ? (fh - 60) / 420 : (fh - 40) / 890, phone ? 9 : Math.max(fw / 860, .62), 1.5));
  const cy = phone ? 470 : 432;
  $('stage').setAttribute('viewBox', `${600 - fw / 2 / s} ${cy - fh / 2 / s} ${W / s} ${Hh / s}`);
}
addEventListener('resize', fit); fit();

const AS = 1.14, [ax, ay] = Room.spot;
$('actor').setAttribute('transform', `translate(${ax - 100 * AS} ${ay - 252 * AS}) scale(${AS})`);
const drawActor = () => { $('actor').innerHTML = C.render(me, { dir: DIRS[dir], walk: walking ? frame / 8 : null, blink, breath }); };
const label = (k, v) => (O[k].find(o => o[0] === v) || ['', ''])[1];
function draw() {
  drawActor();
  $('who').textContent = `${me.name || 'No name yet'}, ${me.age}. ${me.career === 'none' ? 'Between jobs' : label('career', me.career)}`;
  $('four').innerHTML = ['SW', 'SE', 'NE', 'NW'].map(d => C.svg(me, { dir: d })).join('');
  $('undo').disabled = !past.length; $('redo').disabled = !next.length;
  try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {}
}
function set(ch) { past.push(me); if (past.length > 80) past.shift(); next = []; me = { ...me, ...ch }; draw(); }

/* options */
const CROP = { head: '20 0 160 150', body: '40 108 122 116', legs: '46 164 112 106', all: '18 0 164 272' };
const show = (extra, crop, d) => C.svg({ ...me, ...extra }, { box: CROP[crop], dir: d || 'SE', shadow: crop === 'all' });
const tiles = (k, title, crop, extra = () => ({}), list = O[k]) => `<fieldset><legend>${title}</legend><div class="tiles">${list.map(o => `<button data-k="${k}" data-v="${o[0]}" aria-pressed="${me[k] === o[0]}">${show({ ...extra(o[0]), [k]: o[0] }, crop)}${o[1]}</button>`).join('')}</div>`;
const NAMES = { skin: 'Skin tone', hairC: 'Hair color', topC: 'Top color', bottomC: 'Bottom color', shoesC: 'Shoe color', hatC: 'Hat color', bagC: 'Bag color' };
const sw = (k, list) => `<div class="sw" role="group" aria-label="${NAMES[k]}">${list.map((c, i) => `<button data-k="${k}" data-v="${c}" aria-pressed="${me[k] === c}" aria-label="${NAMES[k]} ${i + 1}"><i style="background:${c}"></i></button>`).join('')}</div>`;
const end = '</fieldset>', nohat = () => ({ hat: 'none' }), plain = () => ({ carry: false, bag: 'none' });
const PAGES = {
  cast: () => `<fieldset><legend>Start from a neighbor</legend><div class="tiles" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">${C.PRESETS.map((p, i) => `<button data-cast="${i}" aria-pressed="${p.name === me.name && p.hair === me.hair && p.top === me.top}">${C.svg(p, { box: CROP.all })}${p.name}</button>`).join('')}</div>${end}`,
  face: () => `<fieldset><legend>Skin tone</legend>${sw('skin', C.SKIN)}${end}` + tiles('expr', 'Expression', 'head', nohat) + end + tiles('detail', 'Face details', 'head', nohat) + end,
  hair: () => tiles('hair', 'Style', 'head', nohat) + sw('hairC', C.HAIRC) + end,
  outfit: () => tiles('top', 'Top', 'body', plain) + sw('topC', C.CLOTH) + end + (me.top === 'dress' ? '' : tiles('bottom', 'Bottom', 'legs', plain) + sw('bottomC', C.CLOTH) + end) + tiles('shoes', 'Shoes', 'legs', plain) + sw('shoesC', C.CLOTH) + end,
  extras: () => tiles('hat', 'Headwear', 'head') + (me.hat === 'none' ? '' : sw('hatC', C.CLOTH)) + end + tiles('glasses', 'Glasses', 'head', nohat) + end + tiles('bag', 'Bag', 'body', () => ({ carry: false })) + (me.bag === 'none' ? '' : sw('bagC', C.CLOTH)) + end,
  story: () => `<fieldset><label class="t" for="name">Name</label><input type="text" id="name" maxlength="18" autocomplete="off">${end}<fieldset><label class="t" for="age">Age <span id="agev">${me.age}</span></label><input type="range" id="age" min="18" max="90" value="${me.age}">${end}` +
    tiles('career', 'Career', 'body', () => ({ carry: true, bag: 'none' })) + (me.career === 'none' ? '' : `<div class="chips" style="margin-top:10px"><button data-carry aria-pressed="${me.carry}">Show work outfit and item</button></div>`) + end +
    `<fieldset><legend>Traits, up to three</legend><div class="chips">${C.TRAITS.map(t => { const on = me.traits.includes(t); return `<button data-trait="${t}" aria-pressed="${on}" ${!on && me.traits.length > 2 ? 'disabled' : ''}>${t}</button>`; }).join('')}</div>${end}`
};
function panel(keep) {
  const y = $('opts').scrollTop, a = document.activeElement, mark = a && $('opts').contains(a) ? ['k', 'v', 'cast', 'trait', 'carry'].filter(k => k in a.dataset).map(k => `[data-${k}="${a.dataset[k]}"]`).join('') : '';
  $('tabs').innerHTML = TABS.map(t => `<button role="tab" id="tab-${t[0]}" aria-controls="opts" data-tab="${t[0]}" aria-selected="${t[0] === tab}" tabindex="${t[0] === tab ? 0 : -1}">${t[1]}</button>`).join('');
  $('opts').innerHTML = PAGES[tab](); $('opts').setAttribute('aria-labelledby', 'tab-' + tab);
  if (tab === 'story') $('name').value = me.name;
  $('opts').scrollTop = keep ? y : 0;
  if (keep && mark) $('opts').querySelector(mark)?.focus({ preventScroll: true });
}
function openTab(t, focus) { tab = t; panel(); if (focus) $('tab-' + t).focus(); $('tab-' + t).scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) openTab(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = TABS.findIndex(t => t[0] === tab); openTab(TABS[(i + d + TABS.length) % TABS.length][0], true); });
$('opts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.cast) set({ ...C.PRESETS[d.cast] });
  else if (d.trait) set({ traits: me.traits.includes(d.trait) ? me.traits.filter(t => t !== d.trait) : [...me.traits, d.trait] });
  else if ('carry' in d) set({ carry: !me.carry });
  else if (d.k && me[d.k] !== d.v) set({ [d.k]: d.v, ...(d.k === 'career' ? { carry: true } : {}) });
  panel(true);
});
/* typing and sliding count as one undo step each */
let editing = '';
$('opts').addEventListener('input', e => {
  const id = e.target.id, v = id === 'name' ? { name: e.target.value } : id === 'age' ? { age: +e.target.value } : null; if (!v) return;
  if (editing === id) { me = { ...me, ...v }; draw(); } else { editing = id; set(v); }
  if (id === 'age') $('agev').textContent = me.age;
});
$('opts').addEventListener('change', () => { editing = ''; });

/* toolbar */
const pick = a => a[Math.floor(Math.random() * a.length)], maybe = (k, p) => Math.random() < p ? pick(O[k].slice(1))[0] : 'none';
$('left').onclick = () => { dir = (dir + 3) % 4; drawActor(); };
$('right').onclick = () => { dir = (dir + 1) % 4; drawActor(); };
$('walk').onclick = () => { walking = !walking; $('walk').setAttribute('aria-pressed', walking); drawActor(); };
$('shuffle').onclick = () => {
  const topC = pick(C.CLOTH), other = () => { let c; do c = pick(C.CLOTH); while (c === topC); return c; };
  set({ skin: pick(C.SKIN), expr: pick(O.expr)[0], detail: maybe('detail', .3), hair: pick(O.hair)[0], hairC: pick(C.HAIRC), top: pick(O.top)[0], topC, bottom: pick(O.bottom)[0], bottomC: other(), shoes: pick(O.shoes)[0], shoesC: other(), hat: maybe('hat', .45), hatC: other(), glasses: maybe('glasses', .3), bag: maybe('bag', .3), bagC: other(), career: pick(O.career)[0], carry: true }); panel(true);
};
const back = () => { if (past.length) { next.push(me); me = past.pop(); editing = ''; draw(); panel(true); } }, fwd = () => { if (next.length) { past.push(me); me = next.pop(); editing = ''; draw(); panel(true); } };
$('undo').onclick = back; $('redo').onclick = fwd;
addEventListener('keydown', e => { if (e.target.id === 'name' || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return; e.preventDefault(); e.shiftKey ? fwd() : back(); });
let tt; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };
/* outside Claude, save with a normal browser download */
const browserSave = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); } };
(window.claude?.use ? window.claude.use('downloads') : Promise.resolve(browserSave)).then(dl => {
  if (!dl) return; $('save').hidden = false;
  $('save').onclick = async () => {
    const file = (me.name || 'character').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'character';
    try { await dl.save({ filename: `${file}-${DIRS[dir].toLowerCase()}.svg`, data: C.svg(me, { dir: DIRS[dir], size: [400, 560] }) }); toast('SVG saved'); } catch { toast('The file was not saved'); }
  };
}).catch(() => {});

/* hand-drawn timing: eight walk frames, a slow breath, a blink now and then */
let tick = 0;
setInterval(() => {
  if (document.hidden || calm.matches && !walking) return; tick++;
  if (walking) { frame = (frame + 1) % 8; blink = tick % 34 === 0; drawActor(); return; }
  const b = tick % 34 < 2, br = Math.round((Math.sin(tick / 7) + 1) * 1.5) / 3;
  if (b !== blink || br !== breath) { blink = b; breath = br; drawActor(); }
}, 110);

function start(s) {
  let saved; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  me = clean(s?.me || saved); if (s) { dir = s.dir | 0; tab = PAGES[s.tab] ? s.tab : tab; past = (s.past || []).map(clean); }
  panel(); draw();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ me, dir, tab, past: past.slice(-20) }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
