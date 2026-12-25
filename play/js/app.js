/* The demo screen: keeps the game state, runs the clock and puts the components from ui.js on the page. */
{
const $ = id => document.getElementById(id), { NEEDS, ACT } = Data, calm = matchMedia('(prefers-reduced-motion:reduce)');
let me = Data.player(), folk = Data.neighbours(), today = Data.daily(), seed = Data.seedOf(new Date());
let place = 'home', panel = null, tab = 'about', who = null, filter = 'all', minute = 10 * 60 + 24, day = 12, speed = 1, jobs = [], toasts = [], key = 0, said = null, busy = false, food = Data.food(), open = null, visitor = null, dayOpen = false, talking = false, lot = City.LOT.find(l => l.kind === 'cottage'), flowers = 0, mapOpen = false;
/* the three worlds share one set of calls: walk, hold, pose, turn, stop, head */
const HOUSE = lot, world = () => ({ home: Flat, street: City, room: Inside })[place];
/* the demo opens mid-game: one challenge ready to collect, one on its way */
today[0].done = today[0].goal; if (today[1].goal > 1) today[1].done = Math.floor(today[1].goal / 2);

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const time = () => `${DAYS[(day - 1) % 7]} ${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(Math.floor(minute % 60)).padStart(2, '0')}`;
const score = () => Data.moodScore(me.needs), html = (id, s) => { if ($(id)._h !== s) { $(id)._h = s; $(id).innerHTML = s; } };

/* ---- drawing ---- */
const dailyBody = () => `<div class="sum">${UI.ico('streak')}<div><b>${me.streak}-day streak</b><small>New challenges in ${Data.untilReset()}</small></div></div>${UI.week(me.streak, new Date().getUTCDay())}<h3 class="sec">Today</h3>${today.map(UI.challenge).join('')}`;
function hud() {
  html('clock', UI.speed(speed, time()));
  if (!$('money').children.length) $('money').innerHTML = UI.counter('coin', me.coins, 'Coins') + UI.counter('gem', me.gems, 'Gems');
  $('who').innerHTML = UI.character(me, score());
  $('daybtn').innerHTML = UI.dailyButton(today, dayOpen); $('day').hidden = !dayOpen; if (dayOpen) $('day').innerHTML = dailyBody();
  $('dock').innerHTML = UI.dock([['profile', 'profile', 'Profile'], ['people', 'people', 'Neighbours'], ['build', 'build', 'Build', 0, document.body.dataset.build], ['map', 'map', 'Map']], mapOpen ? 'map' : panel);
  $('go').innerHTML = `<div class="glass zoom" role="group" aria-label="Zoom">${UI.button('−', { a: 'zoom', v: 'out' })}${UI.button('+', { a: 'zoom', v: 'in' })}</div>` + UI.travel(place); $('game').classList.toggle('with-panel', !!panel); $('game').classList.toggle('with-day', dayOpen); idle();
}
const TITLE = { profile: ['profile', 'Profile'], people: ['people', 'Neighbours'], coins: ['coins', 'Coins'], gems: ['gem', 'Gems'] };
const TABS = [['about', 'About'], ['job', 'Job'], ['hobbies', 'Hobbies'], ['places', 'Properties']];
const BODY = {
  profile: () => ({
    about: () => `<div class="sum">${UI.portrait({ ...me.look, expr: Data.EXPR[Data.moodOf(score())] }, { ring: me.xp / 10, badge: me.level })}<div><b>${me.look.name}, ${me.look.age}</b><small>Level ${me.level}, ${1000 - me.xp} points to level ${me.level + 1}</small></div></div>${UI.chips(me.traits.map(t => [t, t]))}<div class="card">${UI.mood(score(), { big: true })}<ul class="feel" style="margin-top:10px">${Data.feelings(me.needs).map(UI.feeling).join('')}</ul></div>`,
    job: () => UI.job(me.job) + `<h3 class="sec">Career path</h3>` + UI.career(me.job),
    hobbies: () => me.hobbies.map(UI.hobby).join(''),
    places: () => `<div class="sum">${UI.ico('place')}<div><b>${UI.num(me.places.reduce((a, p) => a + p.worth, 0))}</b><small>coins of property, ${me.places.length} places</small></div></div>${me.places.map(UI.property).join('')}`
  })[tab](),
  people: () => { const l = folk.filter(n => filter === 'all' || (filter === 'friends' ? n.f >= 40 : n.on)).sort((a, b) => b.f - a.f); return UI.chips([['all', 'All'], ['friends', 'Friends'], ['on', 'Around now']], filter, 'filter') + l.map(n => UI.neighbour(n, who === n.id)).join(''); },
  coins: () => `<div class="sum">${UI.ico('coins')}<div><b>${UI.num(me.coins)}</b><small>coins to spend</small></div></div>${UI.ledger(me.ledger.filter(r => r[3] === 'coin'))}`,
  gems: () => `<div class="sum">${UI.ico('gem')}<div><b>${UI.num(me.gems)}</b><small>gems from challenges and streaks</small></div></div>${UI.ledger(me.ledger.filter(r => r[3] === 'gem'))}`
};
let shown = null;
function side() {
  const p = $('panel'), at = panel + tab, top = shown === at ? $('body')?.scrollTop : 0; p.hidden = !panel; if (!panel) { shown = null; return; }
  const [i, t] = TITLE[panel], f = document.activeElement, mark = p.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : null;
  p.innerHTML = `<header>${UI.ico(i)}<h2>${t}</h2>${UI.round('close', 'Close ' + t, { a: 'panel', v: panel })}</header>${panel === 'profile' ? `<div class="tabs" role="tablist">${TABS.map(q => `<button role="tab" data-a="tab" data-v="${q[0]}" aria-selected="${q[0] === tab}">${q[1]}</button>`).join('')}</div>` : ''}<div id="body">${BODY[panel]()}</div>`;
  $('body').scrollTop = top; shown = at; if (mark) p.querySelector(mark)?.focus({ preventScroll: true });
}
function all() { const f = document.activeElement, m = f?.dataset?.a && !$('panel').contains(f) ? `[data-a="${f.dataset.a}"]${f.dataset.v !== undefined ? `[data-v="${f.dataset.v}"]` : ''}` : null; hud(); side(); line(); if (m && !document.activeElement?.dataset?.a) $('hud').querySelector(m)?.focus({ preventScroll: true }); }
/* with nothing else to do, the character holds the mobile while the chat is open */
const idle = () => { if (jobs.length || open || world().busy()) return; if (talking) world().turn(place === 'home' ? 'SE' : 'SW'); world().hold(talking ? 'text' : ''); };
const line = () => { $('queue').innerHTML = UI.queue(jobs); talk(); };

/* needs change all the time, so only their numbers are touched */
let lastMood = null, lastUp = {};
function meters() {
  if (!$('needs').children.length) $('needs').innerHTML = UI.needs(me.needs);
  for (const k of NEEDS) { const e = $('needs').querySelector(`[data-need=${k}]`), v = me.needs[k], r = Math.round(v); if (e._r === r) continue; e._r = r; e.className = `need ${Data.level(v)}${v > (lastUp[k] ?? v) + 3 ? ' up' : ''}`; e.style.setProperty('--v', v.toFixed(1)); e.querySelector('b').textContent = r + '%'; e.querySelector('.bar').setAttribute('aria-valuenow', r); lastUp[k] = v; }
  const m = Data.moodOf(score()); if (m !== lastMood) { if (lastMood) { $('who').innerHTML = UI.character(me, score()); if (panel === 'profile' && tab === 'about') side(); } lastMood = m; walker.draw(); }
}

/* ---- money ---- */
const roll = {};
function count(kind, to) { const e = document.querySelector(`[data-n=${kind}]`), from = roll[kind] ?? to, t0 = performance.now(); roll[kind] = to; if (calm.matches || from === to) { e.textContent = UI.num(to); return; } const f = t => { if (roll[kind] !== to) return; const k = Math.min(1, (t - t0) / 700); e.textContent = UI.num(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function pay(n, kind, why, icon) {
  if (!n) return; const k = kind === 'gem' ? 'gems' : 'coins'; me[k] += n; me.ledger.unshift([icon, why, n, kind]); me.ledger = me.ledger.slice(0, 30); count(kind, me[k]);
  const b = document.querySelector('.counter.' + kind); b.querySelector('em')?.remove(); const e = document.createElement('em'); e.textContent = (n > 0 ? '+' : '−') + UI.num(Math.abs(n)); if (n < 0) e.className = 'out'; b.append(e); setTimeout(() => e.remove(), 1500); b.setAttribute('aria-label', `${k === 'gems' ? 'Gems' : 'Coins'}: ${UI.num(me[k])}`);
}
function xp(n) { me.xp += n; if (me.xp >= 1000) { me.xp -= 1000; me.level++; note({ icon: 'level', title: `Level ${me.level}!`, text: 'New things to do are waiting.' }); } }

/* ---- messages ---- */
function note(t, stay) { t = { key: 't' + (++key), ...t }; toasts = [...toasts.slice(-1), t]; const box = $('toasts'); box.insertAdjacentHTML('beforeend', UI.toast(t)); while (box.children.length > 2) box.firstChild.remove(); if (!stay) setTimeout(() => untoast(t.key), 4200); }
function untoast(k) { toasts = toasts.filter(t => t.key !== k); document.querySelector(`.toast[data-key=${k}]`)?.remove(); }
function say(t, ms = 3200) { said = { t }; const s = said; talk(); setTimeout(() => { if (said === s) { said = null; talk(); } }, ms); }

/* ---- the character. js/flat.js draws them at home, js/city.js in the town and js/inside.js in the town's places ---- */
const tag = document.createElement('div'); tag.id = 'say';
Flat.pace = () => calm.matches ? 40 : speed === 4 ? 1.5 : .72;
City.pace = () => speed === 4 ? 1.8 : 1; City.running = () => (speed > 0 || place !== 'street') && !mapOpen;
/* a point over the character's head, in percent of the scene */
const head = () => { const q = world().head(); return place === 'street' ? [q[0] / $('game').clientWidth * 100, q[1] / $('game').clientHeight * 100] : q; };
const follow = () => { const q = head(); tag.style.left = q[0] + '%'; tag.style.top = q[1] + '%'; };
Flat.moved = () => { if (place === 'home') follow(); }; Inside.moved = () => { if (place === 'room') follow(); };
const walker = { draw() { const m = Data.EXPR[Data.moodOf(score())]; Flat.mood(m); City.mood(m); Inside.mood(m); }, enter() {
  $(place).append(tag); City.move($(place === 'street' ? 'street' : 'around')); if (place === 'street') City.around(null); if (place === 'home') { Flat.stop(); Flat.hold(''); Flat.pose(''); Flat.walk('door', null, true); if (!jobs.length) Flat.walk(Flat.REST); }
  else if (place === 'room') { Inside.open(Data.TOWN[lot.kind][2], { ...me.look, expr: Data.EXPR[Data.moodOf(score())] }); pins(); } else City.start(); follow(); } };
/* the town's pins stand at the front doors and move along with the picture */
const DOORS = [HOUSE, ...City.LOT.filter(l => Data.TOWN[l.kind])], label = l => l === HOUSE ? 'Home' : Data.TOWN[l.kind]?.[0] || (liver(l) ? liver(l).name + "'s home" : l.name), liver = l => folk.find(n => Data.LIVE[n.id] === l.kind && City.LOT.find(q => q.kind === l.kind) === l);
function pins() {
  /* things that have no fixed place for their bubble get it right above them; .more marks these, a touch screen does not show them */
  const all = w => Object.entries(w.USE).filter(q => q[0] !== 'rug').map(([k, u]) => { const p = UI.pin(k, u.icon || 'chat', u.name || 'Talk', u.pin ? w.at(...u.pin) : above(k)); return u.pin ? k === 'door' && w === Inside ? p.replace('class="pin', 'class="pin stay') : p : p.replace('class="pin', 'class="pin more'); }).join('');
  const above = k => { const v = $(place === 'room' ? 'room' : 'home').querySelector('svg'), V = v.viewBox.baseVal; let b = null; for (const e of v.querySelectorAll(`[data-use="${k}"]`)) { const q = e.getBBox(); if (!b || q.y < b.y) b = q; } return b ? [(b.x + b.width / 2 - V.x) / V.width * 100, (b.y - 8 - V.y) / V.height * 100] : [0, 0]; };
  $('homepins').innerHTML = all(Flat); $('roompins').innerHTML = place === 'room' ? all(Inside) : ''; if (!$('streetpins').children.length) $('streetpins').innerHTML = DOORS.map(l => UI.pin(l.id, l === HOUSE ? 'home' : Data.TOWN[l.kind][1], label(l), [0, 0])).join('');
}
City.moved = () => { const W = $('game').clientWidth, H = $('game').clientHeight; DOORS.forEach((l, i) => { const e = $('streetpins').children[i], q = City.px(l.x + l.w / 2, l.y + l.d + .2, 40), out = q[0] < 20 || q[1] < 60 || q[0] > W - 20 || q[1] > H - 20; e.hidden = out; if (!out) { e.style.left = q[0] + 'px'; e.style.top = q[1] + 'px'; } }); if (place === 'street') follow(); };
/* what the player is waiting for on the way */
let waiting = ''; const WAIT = { light: ['street', 'Waiting for the green light'], car: ['street', 'Letting the cars pass'], person: ['people', 'After you!'] };
City.waits = w => { waiting = w; talk(); };
City.strolled = () => { me.needs.fun = Math.min(100, me.needs.fun + 5); if (bump('walk')) all(); };

function talk() { const j = jobs[0]; for (const b of document.querySelectorAll('.scene .pin')) b.classList.toggle('on', !!j?.here && place !== 'street' && ([j.then, j.use].includes(b.dataset.v) || (place === 'room' && !!j.pose && Inside.find(j.pose) === Inside.USE[b.dataset.v]))); tag.innerHTML = (said ? UI.bubble(said.t) : '') + (place === 'street' && WAIT[waiting] ? UI.doing(...WAIT[waiting]) : j ? UI.doing(j.icon, j.here ? j.doing : 'On the way') : ''); }

/* fit the picture in the space the HUD leaves free; dragging moves it when it is larger than the screen */
/* rooms open a little away, so the houses next door are in view */
const OPEN = .8; let pan = [0, 0], box = null, near = OPEN;
function fit() {
  const W = $('game').clientWidth, H = $('game').clientHeight, small = W <= 700, s = { ar: place === 'room' ? Inside.ar : Flat.viewBox[2] / Flat.viewBox[3] }, e = $(place), top = small ? 64 : 84, low = small ? 84 : 80, r = small ? 0 : talking && W > 900 ? 360 : panel ? (W > 900 ? 456 : 340) : 92, l = small ? 60 : 92, w0 = W - r - l, cx = l + w0 / 2, cy = top + (H - top - low) / 2; let w, x, y;
  if (place === 'street') { box = [0, 0, W, H]; City.size(); return; }
  { w = small ? Math.max(W * 1.55, 560) : Math.min(w0 * .98, (H - top - low + 24) * s.ar); if (near < 1) w *= near; x = small ? cx - w * .47 : cx - w / 2; y = cy - w / s.ar / 2; if (near > 1) { const c = head(); x -= (near - 1) * w * c[0] / 100 - pan[0]; y -= (near - 1) * w / s.ar * c[1] / 100 - pan[1]; w *= near; } else if (w > w0) x = Math.min(l + 20, Math.max(W - 20 - w, x + pan[0])); }
  e.style.cssText = `--ar:${s.ar};width:${w}px;left:${x}px;top:${y}px`; box = [x, y, w, w / s.ar]; if (open) put();
  if (place === 'home' || Inside.id) { const [W2, D2] = world().size(); City.around({ lot, W: W2, D: D2, vb: place === 'home' ? Flat.viewBox : Inside.box, box }); }
}
/* bring a thing into view on small screens */
function show(p) { if (!box || place === 'street') return; const W = $('game').clientWidth, x = box[0] + box[2] * p[0] / 100; if (x < 110 || x > W - 60) { pan[0] += W / 2 + 30 - x; fit(); } }

/* ---- the lists that open on things ---- */
const small2 = a => ({ a: 'do', v: a, icon: ACT[a].icon || a, give: ACT[a].give, coins: ACT[a].coins });
const MENU = {
  fridge: () => ['What to eat?', 'eat', [...food.filter(f => f.n || f.home).map(f => ({ a: 'food', v: f.id, icon: f.id, name: f.name, note: f.n ? `${f.n} left, ${f.min} min` : 'Cook some first', give: f.give, off: !f.n })), { a: 'shop', icon: 'bag', name: 'Order groceries', note: 'Fills the fridge again', coins: -Data.SHOPPING, off: me.coins < Data.SHOPPING || Data.food().every((f, i) => f.home || food[i].n >= f.n) }]],
  bed: () => ['Bed', 'nap', [{ ...small2('nap'), name: 'Take a nap', note: '40 min' }, { ...small2('sleep'), name: 'Sleep', note: '8 hours, time runs faster' }]],
  phone: () => ['Your mobile', 'phone', [{ ...small2('scroll'), name: 'Scroll on the sofa', note: '15 min' }, ...[...folk].sort((a, b) => b.f - a.f).map(n => ({ a: 'call', v: n.id, look: n.look, name: 'Call ' + n.name, note: n.on ? Data.tier(n.f) : n.now, off: !n.on }))]],
  sofa: () => ['Sofa', 'comfort', [{ ...small2('comfort'), name: 'Put your feet up', note: '20 min' }, { ...small2('tv'), name: 'Watch TV', note: '30 min' }, { ...small2('scroll'), name: 'Scroll on your mobile', note: '15 min' }, { a: 'read', v: 'mystery:sofa', icon: 'reading', name: 'Read a book', note: '25 min', give: Data.BOOKS[0].give }]],
  table: () => ['Dining table', 'coffee', [{ ...small2('tea'), name: 'Sit with a cup of tea', note: '10 min' }, { a: 'use', v: 'fridge', icon: 'eat', name: 'Eat something', note: 'Choose from the fridge' }]],
  books: () => ['What to read?', 'reading', Data.BOOKS.map(b => ({ a: 'read', v: b.id + ':bean', icon: 'reading', name: b.name, note: b.note + ', 25 min', give: b.give }))],
  desk: () => ['Freelance work', 'desk', [{ ...small2('gig'), give: null, name: 'Draw a logo', note: '18 min' }, { ...small2('desk'), give: null, name: 'Animate an advert', note: '40 min' }]],
  cafe: () => ['Slow Drip', 'coffee', [{ ...small2('latte'), name: 'Latte', note: 'To drink at a table' }, { ...small2('slice'), name: 'Slice of cake', note: '10 min' }, { ...small2('lunch'), name: 'Sandwich', note: '14 min' }]],
  bakery: () => ['Little Crumb', 'cake', [{ ...small2('lunch'), name: 'Filled roll', note: 'To eat at the table' }, { ...small2('slice'), name: 'Slice of cake', note: '10 min' }, { ...small2('loaf'), give: null, name: 'Loaf of bread', note: 'Two sandwiches for your fridge' }]],
  florist: () => ['Petal Post', 'garden', [{ ...small2('bouquet'), give: null, name: 'Bouquet to give away', note: flowers ? `You have ${flowers}` : 'A gift for a neighbour' }, { ...small2('posy'), name: 'Flowers for yourself', note: 'A little treat' }]]
};
/* things that need no choice start at once */
const ONE = { cooker: 'cook', shower: 'shower', guitar: 'music', tv: 'tv', plant: 'garden', snake: 'garden', fern: 'garden', basin: 'brush' };
const lists = k => MENU[place === 'room' ? Inside.USE[k].menu : k];
function put() { const m = $('menu'), p = world().at(...world().USE[open].pin), W = $('game').clientWidth, H = $('game').clientHeight, x = box[0] + box[2] * p[0] / 100, y = box[1] + box[3] * p[1] / 100, w = m.offsetWidth, h = m.offsetHeight, right = x + 34 + w < W - 12; m.style.left = Math.max(10, Math.min(W - w - 10, right ? x + 34 : x - w - 34)) + 'px'; m.style.top = Math.max(76, Math.min(H - h - 80, y - 40)) + 'px'; }
function shut(focus) { if (!open) return; if (place === 'home' && open === 'fridge' && !jobs[0]?.on?.includes('fridge')) { Flat.set('fridge', false); if (!jobs.length) Flat.hold(''); } const k = open; open = null; $('menu').hidden = true; if (focus) document.querySelector(`.pin[data-v=${k}]`)?.focus({ preventScroll: true }); }
function list(k) { shut(); open = k; if (place === 'room') { if (!jobs.length) Inside.walk(k); } else if (k === 'fridge') { if (jobs.length) Flat.set('fridge', true); else Flat.walk('fridge', () => { if (open === 'fridge' && !jobs.length) { Flat.set('fridge', true); Flat.hold('reach'); } }); } const m = $('menu'); m.innerHTML = UI.menu(...lists(k)()); m.setAttribute('aria-label', lists(k)()[0]); m.hidden = false; put(); m.focus({ preventScroll: true }); }

/* ---- doing things ---- */
function add(id, more = {}) {
  const a = ACT[id]; shut(); if (jobs.length >= 4) return note({ icon: 'daily', title: 'That is enough for now', text: 'Finish or cancel something first.' });
  if (a.shift && jobs.some(j => j.shift)) return; if (a.shift && me.job.worked) return note({ icon: 'work', title: 'Shift done for today', text: 'Come back tomorrow.' }); if (a.coins < 0 && me.coins < -a.coins) return note({ icon: 'coin', title: 'Not enough coins' });
  if (speed === 0) speed = 1; jobs.push({ ...a, icon: a.icon || id, key: 'j' + (++key), t: 0, ...more }); if (jobs.length === 1) begin(); all(); return true;
}
/* walk there first, then start: time for the job only counts once the character has arrived */
function begin() {
  const j = jobs[0], w = world(); if (!j) return; const here = () => { if (jobs[0] !== j) return; j.here = true; w.hold(j.hold); if (j.face) w.turn(j.face); for (const u of j.on || []) if (u !== 'fridge') w.set(u, true); w.pose(j.away ? 'away' : j.pose); talk(); };
  if (place === 'street') { w.hold(''); w.walk(j.spot || City.LOT.find(l => l.kind === 'office').id, here); return; } const u = place === 'room' ? Inside.find(j.use) || Inside.USE.door : Flat.USE[j.use]; if (innerWidth <= 700 && u) show(w.at(...u.at));
  /* some things are fetched first and then carried somewhere: food to the table, a book to the bean bag */
  w.hold(''); w.walk(place === 'room' ? (Inside.find(j.use) ? j.use : 'door') : j.use || Flat.REST, () => { if (jobs[0] !== j) return; if (!j.then) return here(); const f = j.use === 'fridge'; if (f) Flat.set('fridge', true); w.hold('reach'); setTimeout(() => { if (f) Flat.set('fridge', false); if (jobs[0] === j) { w.hold(j.carry); const t = place === 'room' ? Inside.find(j.then) : Flat.USE[j.then]; if (innerWidth <= 700 && t) show(w.at(...t.at)); w.walk(j.then, here); } }, 700 / Flat.pace()); });
}
/* leave the thing as it was found */
function leave(j) { const w = world(); for (const u of j.on || []) w.set(u, false); if (j.food && !j.here) food.find(f => f.id === j.food).n++; w.stop(); w.hold(''); w.pose(''); if (place === 'street') City.free(); }
/* stop everything, for example because the player clicked somewhere else. Nothing is paid before it is finished */
function drop() { if (!jobs.length) return; leave(jobs[0]); for (const j of jobs.slice(1)) if (j.food) food.find(f => f.id === j.food).n++; jobs = []; line(); }
const bump = (ev, n = 1) => { for (const c of today) if (c.id === ev && c.done < c.goal) { c.done = Math.min(c.goal, c.done + n); if (c.done >= c.goal) note({ icon: c.icon, title: `${c.name} done!`, text: 'Your reward is ready.', btn: ['Collect', 'claim', c.id] }, true); return true; } };
const DONE = { eat: 'Yes! This is exactly what I wanted.', cook: 'Curry for two days!', gig: 'A tiny logo, done.', comfort: 'Best sofa in town.', tv: 'One more episode?', garden: 'Drink up, little leaves.', painting: 'Not bad at all.', nap: 'Good as new.', shower: 'So fresh!', music: 'That riff is finally clicking.', phone: 'I missed that laugh.', desk: 'Invoice sent!', chat: 'Everyone is so kind here.', work: 'Shift done. Home time!' };
function finish(j) {
  leave(j);
  for (const k in j.give) me.needs[k] = Math.max(0, Math.min(100, me.needs[k] + j.give[k]));
  if (j.coins) pay(j.coins, 'coin', j.why || 'Freelance work', j.icon); if (j.item) flowers++; if (j.stock === 'all') food = Data.food().map(f => f.home ? food.find(q => q.home) : f); else if (j.stock) food.find(f => f.id === j.stock).n += 2;
  if (j.shift) { me.job.worked = true; me.job.perf = Math.min(100, me.job.perf + 6); pay(me.job.pay, 'coin', 'Shift at ' + me.job.at, 'work'); }
  const h = j.hobby && me.hobbies.find(q => q.id === j.hobby); if (j.ev === 'cook') { food.find(f => f.home).n += 2; bump('hobby'); note({ icon: 'hunger', title: 'Curry is ready', text: 'Two portions are in the fridge.' }); } if (h) { h.xp += 20; if (h.xp >= 100 && h.lvl < 10) { h.xp -= 100; h.lvl++; note({ icon: h.id, title: `${h.name} level ${h.lvl}`, text: 'Practice pays off.' }); } h.xp = Math.min(100, h.xp); }
  if (j.pal) warm(j.pal, j.f); xp(5); bump(j.ev); if (j.guest) { Flat.guest(friend(j.guest).look); visitor = { id: j.guest, min: 90 }; } say(j.line || DONE[j.food ? 'eat' : j.ev === 'cook' ? 'cook' : j.icon] || 'That was fun.');
}
function warm(id, f) { const n = folk.find(q => q.id === id), was = Data.tier(n.f); n.f = Math.min(100, n.f + f); if (Data.tier(n.f) !== was) note({ look: n.look, title: `${n.name} is now: ${Data.tier(n.f)}`, text: 'Your friendship grew.' }); }
function curtain(icon, text, mid, end) { busy = true; const c = $('curtain'), ms = calm.matches ? 0 : 420; c.innerHTML = UI.ico(icon) + text; c.classList.add('on'); setTimeout(() => { mid(); City.ready(place === 'street' ? 4000 : 2500).then(() => setTimeout(() => { c.classList.remove('on'); busy = false; end?.(); }, ms)); }, ms); }
/* to: home, street or room. The room is the inside of the given lot; the street starts at the door of the place one was in */
function go(to, then, where) {
  if (busy || to === place) return then?.();
  curtain(to === 'room' ? Data.TOWN[where.kind][1] : to, to === 'home' ? 'Heading home' : to === 'room' ? label(where) : 'Off to the street', () => {
    drop(); shut(); if (place === 'street') City.stop(); pan = [0, 0]; near = OPEN; $(place).hidden = true; place = to; $(to).hidden = false; if (to === 'room') lot = where; else if (to === 'home') lot = HOUSE; else City.place(lot.id); light(null); fit(); walker.enter(); fit(); follow(); all(); }, () => { then?.(); $('go').lastChild.focus({ preventScroll: true }); });
}
/* ---- clicking in the town: walk to a place and go in, walk to a person, or just walk to that spot ---- */
function arrive(l) {
  if (l === HOUSE) return go('home'); if (Data.TOWN[l.kind]) return go('room', null, l); const n = liver(l); if (n) return n.on ? add('chat', { icon: 'visit', doing: 'Visiting ' + n.name, spot: l.id, pal: n.id, f: 8, line: `${n.name}'s place is so cozy.` }) : add('bell', { spot: l.id, line: `${n.name} is not home. Maybe later.` });
  add(l.group === 'Homes' ? 'bell' : l.group === 'Devotional' ? 'pray' : 'view', { spot: l.id });
}
function walkTo(h) { if (busy) return; shut(); drop(); if (speed === 0) { speed = 1; hud(); } City.hold(''); if (h.lot) City.walk(h.lot.id, () => arrive(h.lot)); else City.walk(h.at, idle); }
function hello(i) { const n = folk[City.who(i).c - 1]; drop(); if (speed === 0) speed = 1; add('chat', { who: i, spot: 'who' + i, ...(n ? { doing: 'Chatting with ' + n.name, pal: n.id, f: 4, line: `${n.name} is good company.` } : {}) }); }
/* a longer way is shortened behind the curtain, so nobody has to walk across the whole map */
function travel(h, then) {
  const far = () => { const k = h.lot ? h.lot.id : h.at, f = () => then ? City.walk(k, then) : walkTo(h); if (City.length(k) < 24) return f(); curtain('walk', 'On the way', () => { drop(); City.place(City.near(k, 8)); }, f); }; if (place === 'street') { drop(); far(); } else go('street', far);
}
/* the ground of a room or the home */
function floor(e) {
  const w = world(), r = $(place).querySelector('svg:not(.ico)').getBoundingClientRect(), p = w.floor((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100), [W, D] = w.size(); if (busy || p[0] < -.3 || p[1] < -.3 || p[0] > W + .3 || p[1] > D + .3) return; drop(); w.pose(''); w.hold(''); w.walk(place === 'home' ? Flat.snap(...p) : p, idle);
}

/* ---- the map of the whole town ---- */
const MAP = [-3500, -1000, 15700, 8500], mapAt = (x, y, z = 0) => { const p = Room.iso(x, y, z); return [(p[0] - MAP[0]) / MAP[2] * 100, (p[1] - MAP[1]) / MAP[3] * 100]; };
function map(on) {
  mapOpen = on; $('map').hidden = !on; hud(); if (!on) return $('dock').querySelector('[data-v=map]')?.focus({ preventScroll: true }); shut(); if (panel) DO.panel(panel); const p = place === 'street' ? City.pos : [lot.x + lot.w / 2, lot.y + lot.d], here = mapAt(...p);
  $('map').innerHTML = `<header>${UI.ico('map')}<div><h2>Town map</h2><small>Click any place to go there</small></div><a class="btn" href="${document.body.dataset.map}" target="_blank" rel="noopener">Buy land</a>${UI.round('close', 'Close map', { a: 'map' })}</header><div class="sheet" tabindex="0" aria-label="Map"><div class="paper"><img src="art/town-map.webp" alt="The whole town seen from above" draggable="false">${DOORS.map(l => UI.pin('go-' + l.id, l === HOUSE ? 'home' : Data.TOWN[l.kind][1], label(l), mapAt(l.x + l.w / 2, l.y + l.d / 2, l.h * .5))).join('')}<i class="here" style="left:${here[0]}%;top:${here[1]}%">${UI.portrait(me.look)}</i></div></div>`;
  const s = $('map').querySelector('.sheet'), f = $('map').querySelector('.paper'); s.scrollLeft = f.offsetWidth * here[0] / 100 - s.clientWidth / 2; s.scrollTop = f.offsetHeight * here[1] / 100 - s.clientHeight / 2; s.focus({ preventScroll: true });
}
const onMap = e => { const r = $('map').querySelector('.paper').getBoundingClientRect(); return City.pick(MAP[0] + (e.clientX - r.left) / r.width * MAP[2], MAP[1] + (e.clientY - r.top) / r.height * MAP[3]); };
const friend = id => folk.find(n => n.id === id);

/* the left card starts closed, with the needs hidden, and remembers how this player left it */
let wide = false; try { wide = localStorage.getItem('blockzero-bar') === 'open'; } catch {}
function bar() { $('side').classList.toggle('open', wide); const b = $('fold'); b.innerHTML = UI.gly('next'); b.setAttribute('aria-expanded', wide); b.setAttribute('aria-label', wide ? 'Hide needs' : 'Show needs'); $('fold').title = wide ? 'Hide needs' : 'Show needs'; }

/* ---- live chat on the right: closed it is a narrow bar of faces ---- */
let room = 'all', typing = null; const logs = {}, unread = { all: 3, juno: 1 }, told = new Set(), chats = {};
for (const k in Talk.START) logs[k] = Talk.START[k].map(([id, text, at]) => ({ id, text, time: at }));
const rooms = () => [{ id: 'all', name: 'Everyone', unread: unread.all || 0 }, ...[...folk].sort((a, b) => b.on - a.on || b.f - a.f).map(n => ({ id: n.id, name: n.name, look: n.look, on: n.on, unread: unread[n.id] || 0 }))];
const heads = () => { const h = $('chat').querySelector('.heads'), x = h.scrollLeft; h.innerHTML = UI.chatHeads(rooms(), talking ? room : null); h.scrollLeft = x; const c = $('chat').querySelector('.chat-top'); if (c) c.outerHTML = UI.chatBar(rooms()).split('<div class="heads">')[0]; };
function log() { const l = $('chat').querySelector('.log'); if (!l) return; l.innerHTML = UI.chatLog(logs[room].map(m => { const n = m.id !== 'me' && friend(m.id); return { me: !n, text: m.text, time: m.time, look: n && n.look, name: n && room === 'all' ? n.name : '' }; }), typing?.room === room ? friend(typing.id) : null); l.scrollTop = l.scrollHeight; }
function chat(r, focus) {
  if (r) { const was = talking; talking = true; room = r; unread[r] = 0; if (panel) { panel = null; all(); } if (!was) fit(); } const c = $('chat'); c.classList.toggle('open', talking); $('game').classList.toggle('with-chat', talking); idle();
  if (!talking) { c.innerHTML = UI.chatBar(rooms()); return; } const n = friend(room), on = folk.filter(q => q.on).length;
  c.innerHTML = UI.chatRoom(n ? { ...n, note: n.now } : { id: 'all', name: 'Everyone', note: `${on} neighbours around now` }, rooms(), n && !n.on ? [] : Talk.QUICK[n ? 'one' : 'all']); log();
  c.querySelector('.heads [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (focus && innerWidth > 700) c.querySelector('input').focus({ preventScroll: true });
}
function hear(r, id, text) { logs[r].push({ id, text, time: time().slice(4) }); logs[r] = logs[r].slice(-60); if (talking && room === r) log(); else if (id !== 'me') { unread[r] = (unread[r] || 0) + 1; heads(); } }
function send(text) {
  text = text.trim(); if (!text) return; const r = room, awake = folk.filter(n => n.on), n = r === 'all' ? awake[logs.all.length % awake.length] : friend(r); hear(r, 'me', text);
  if (!n.on) return setTimeout(() => note({ look: n.look, title: `${n.name} will read it later`, text: n.now + '.' }), 500);
  const a = Talk.answer(n, text), home = place === 'home'; if (a.topic === 'come' && r !== 'all') a.text = visitor?.id === n.id ? 'I am already here!' : home ? a.text : 'Tell me when you are home!';
  setTimeout(() => { typing = { room: r, id: n.id }; log(); }, 500);
  setTimeout(() => {
    if (typing?.room === r && typing.id === n.id) typing = null; hear(r, n.id, a.text); const k = chats[n.id] = (chats[n.id] || 0) + 1;
    if (k === 1) bump('chat'); if (k <= 5) { me.needs.social = Math.min(100, me.needs.social + 4); warm(n.id, 1); } all(); meters();
    if (a.topic === 'come' && r !== 'all' && home && visitor?.id !== n.id) setTimeout(() => { if (place !== 'home') return; Flat.guest(n.look); visitor = { id: n.id, min: 90 }; note({ look: n.look, title: `${n.name} is here`, text: 'They will stay for a while.' }); }, 2500);
  }, 1500 + Math.min(1500, a.text.length * 22));
}
document.addEventListener('submit', e => { if (!e.target.matches('.write') || e.target.closest('[data-sample]')) return; e.preventDefault(); const i = e.target.elements.text; send(i.value); i.value = ''; });
/* the street talks on its own now and then */
let nextLive = performance.now() + 14000;
setInterval(() => { if (performance.now() < nextLive || document.hidden || !speed || busy || !$('kit').hidden) return; nextLive = performance.now() + 20000 + Math.random() * 20000; const q = Talk.live(folk, told); if (q) hear('all', ...q); }, 1000);

const DO = {
  zoom(v) { const to = v === 'in' ? 1.35 : 1 / 1.35; let n = calm.matches ? 1 : 8; const f = to ** (1 / n), go = () => { zoom(f); if (--n > 0) requestAnimationFrame(go); }; go(); },
  side() { wide = !wide; try { localStorage.setItem('blockzero-bar', wide ? 'open' : 'closed'); } catch {} bar(); },
  panel(v) { if (v === 'map') return map(!mapOpen); panel = panel === v ? null : v; if (panel) { talking = false; chat(); } if (panel === 'profile') tab = 'about'; fit(); all(); if (panel) $('panel').focus({ preventScroll: true }); },
  tab(v) { tab = v; side(); }, filter(v) { filter = v; side(); }, open(v) { who = who === v ? null : v; side(); },
  speed(v) { speed = +v; hud(); }, go(v) { go(v); }, map() { map(!mapOpen); },
  use(v) {
    if (busy) return; if (v.startsWith('go-')) { map(false); return travel({ lot: City.lot(v.slice(3)) }); } if (place === 'street') return walkTo({ lot: City.lot(v) });
    if (place === 'room') { const u = Inside.USE[v]; if (v === 'door') return go('street'); if (open === v) return shut(true); if (u.menu) return list(v); if (u.who !== undefined) { const n = folk[u.who - 1]; return add('chat', { at: 'room', use: v, ...(n ? { doing: 'Chatting with ' + n.name, pal: n.id, f: 4, line: `${n.name} is good company.` } : {}) }); } return add(u.act, { use: v, pose: u.pose ? v : '' }); } if (v === 'door') return go('street'); if (open === v) return shut(true); if (MENU[v]) list(v); else if (v === 'bean') DO.read('mystery:bean'); else if (ONE[v]) add(ONE[v], ONE[v] === 'garden' ? { use: v } : {}); }, unmenu() { shut(true); },
  food(v) { const f = food.find(q => q.id === v); if (f?.n && add('eat', { icon: v, food: v, doing: f.doing, min: f.min, give: f.give, carry: 'food:' + v, hold: 'bite:' + v })) f.n--; }, shop() { if (me.coins < Data.SHOPPING) return; pay(-Data.SHOPPING, 'coin', 'Groceries', 'bag'); food = Data.food().map(f => f.home ? food.find(q => q.home) : f); list('fridge'); },
  read(v) { const [id, seat] = v.split(':'), b = Data.BOOKS.find(q => q.id === id); add('read', { doing: 'Reading ' + b.name, give: b.give, hobby: b.hobby, carry: 'book:' + id, hold: 'book:' + id, then: seat, pose: seat }); },
  daily() { dayOpen = !dayOpen; if (dayOpen) shut(); all(); }, chat(v) { chat(v === 'last' ? room : v, true); }, unchat() { talking = false; chat(); fit(); $('chat').querySelector('button').focus({ preventScroll: true }); }, quick(v) { send(v); },
  call(v) { const n = friend(v); add('phone', { doing: 'Calling ' + n.name, pal: v, f: 5, line: `${n.name} made me laugh.` }); },
  practise(v) { const act = v === 'cooking' ? 'cook' : v; if (innerWidth <= 700 && panel) DO.panel(panel); if (place === 'home') add(act); else go('home', () => add(act)); },
  do(v) { if (place === 'room' && ACT[v].at === 'room') add(v, { use: open, pose: ACT[v].then }); else add(v); if (innerWidth <= 700 && panel) DO.panel(panel); }, cancel(v) { const first = jobs[0]?.key === v; if (first) leave(jobs[0]); else { const q = jobs.find(j => j.key === v); if (q?.food) food.find(f => f.id === q.food).n++; } jobs = jobs.filter(j => j.key !== v); if (first) begin(); line(); },
  claim(v) { const c = today.find(q => q.id === v); if (!c || c.claimed || c.done < c.goal) return; c.claimed = true; pay(c.coins, 'coin', c.name + ' reward', c.icon); pay(c.gems, 'gem', c.name + ' reward', c.icon); xp(c.xp); for (const t of toasts) if (t.btn?.[2] === v) untoast(t.key); if (today.every(q => q.claimed)) note({ icon: 'trophy', title: 'All three done!', text: 'See you tomorrow for more.' }); all(); },
  untoast, kit() { location.hash = 'components'; }, play() { location.hash = ''; },
  nchat(v) { untoastAll(v); chat(v, true); }, thanks(v) { DO.nchat(v); send('Thank you for the drawing!'); },
  invite(v) { const n = friend(v); const f = () => add('phone', { doing: 'Inviting ' + n.name, pal: v, f: 4, guest: v, line: `${n.name} is here!` }); if (place === 'home') f(); else go('home', f); },
  visit(v) { const n = friend(v), l = City.LOT.find(q => q.kind === Data.LIVE[v]); if (busy) return; if (innerWidth <= 700 && panel) DO.panel(panel); travel({ lot: l }, () => add('chat', { icon: 'visit', doing: 'Visiting ' + n.name, spot: l.id, pal: v, f: 8, line: `${n.name}'s place is so cozy.` })); },
  gift(v) { $('dlg').innerHTML = UI.gifts(friend(v), me.coins, flowers); $('dlg').showModal(); }, shut() { $('dlg').close(); },
  give(v) { const [id, g] = v.split(':'), q = [Data.BOUQUET, ...Data.GIFTS].find(x => x.id === g), n = friend(id); $('dlg').close(); if (me.coins < q.cost || (g === 'flowers' && !flowers--)) return; pay(-q.cost, 'coin', `Gift for ${n.name}`, 'gift'); warm(id, q.f); note({ look: { ...n.look, expr: 'joy' }, title: `${n.name} loves it!`, text: `${q.name}, friendship +${q.f}` }); bump('gift'); all(); }
};
const untoastAll = id => { for (const t of toasts) if (t.btn?.[2] === id) untoast(t.key); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (dragged) { dragged = false; return; } const u = e.target.closest('[data-use]'); if (u) return DO.use(u.dataset.use); if (open && !e.target.closest('#menu')) shut(); if (dayOpen && !e.target.closest('#daily')) { dayOpen = false; hud(); } if (b && !b.disabled && !b.closest('[data-sample]')) DO[b.dataset.a]?.(b.dataset.v); else if (e.target === $('dlg')) $('dlg').close(); else if (!b && !busy) {
  if (e.target.closest('#map .paper')) { const h = onMap(e); map(false); travel(h); } else if (e.target.closest('#street')) { const r = $('street').getBoundingClientRect(), h = City.hit(e.clientX - r.left, e.clientY - r.top); if (h.who !== undefined) hello(h.who); else walkTo(h); } else if (e.target.closest('#home,#room')) floor(e); } });
/* drag the picture */
let grab = null, dragged = false;
for (const id of ['home', 'street', 'room']) $(id).addEventListener('pointerdown', e => { if (grab) { pinch = [e.pointerId, e.clientX, e.clientY]; return; } grab = [e.clientX, e.clientY, ...pan, e.pointerId]; dragged = false; });
let pinch = null;
/* closer or further away: the wheel, two fingers or the + and − buttons */
function zoom(f) { if (place === 'street') return City.zoom(f); const n = Math.max(.4, Math.min(2.6, near * f)); pan = n <= 1 || near < 1 ? [0, 0] : pan.map(v => v * n / near); near = n; fit(); }
for (const id of ['home', 'street', 'room']) $(id).addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .0022)); }, { passive: false });
/* the round black bubble of the thing under the mouse. It stays a moment, so the mouse can reach it */
let lit = null, fade = 0;
function light(k) { clearTimeout(fade); if (k === lit) return; const f = () => { document.querySelector('.scene .pin.live')?.classList.remove('live'); lit = k; if (k) $(place).querySelector(`.pin[data-v="${k}"]`)?.classList.add('live'); }; if (k) f(); else fade = setTimeout(f, 300); }
$('game').addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || grab || busy || open || mapOpen) return light(null); const t = e.target; if (t.tagName !== 'CANVAS') return light(t.closest('.scene .pin')?.dataset.v || t.closest('.scene [data-use]')?.dataset.use || null);
  const r = $('game').getBoundingClientRect(), h = City.hit(e.clientX - r.left, e.clientY - r.top); t.style.cursor = h.lot || h.who !== undefined ? 'pointer' : ''; light(h.lot ? h.lot.id : null);
}); $('game').addEventListener('pointerleave', () => light(null));
addEventListener('pointermove', e => {
  if (!grab) return; if (pinch) { const d = () => Math.hypot(grab[0] - pinch[1], grab[1] - pinch[2]), a = d(); if (e.pointerId === pinch[0]) pinch = [e.pointerId, e.clientX, e.clientY]; else { grab[0] = e.clientX; grab[1] = e.clientY; } if (a > 20) zoom(d() / a); dragged = true; return; }
  const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; if (!dragged && Math.hypot(dx, dy) < 8) return; dragged = true; if (place === 'street') { City.drag(dx, dy); grab[0] = e.clientX; grab[1] = e.clientY; return; } const x0 = box[0], y0 = box[1]; pan = [grab[2] + dx, grab[3] + dy]; fit(); if (box[0] === x0) grab[2] = pan[0] - dx; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (grab && dragged) setTimeout(() => { dragged = false; }, 0); grab = pinch = null; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && mapOpen) return map(false); if (e.key === 'Escape' && open) return shut(true); if (e.key === 'Escape' && dayOpen) { DO.daily(); return $('daybtn').firstChild.focus({ preventScroll: true }); } if (e.key === 'Escape' && talking) return DO.unchat(); if (e.key === 'Escape' && !$('dlg').open) { if (!$('kit').hidden) DO.play(); else if (panel) DO.panel(panel); } });

/* ---- time: one real second is two game minutes ---- */
let then = performance.now(), shownMin = -1;
setInterval(() => {
  const now = performance.now(), dt = Math.min(1, (now - then) / 1000) * 2 * speed * (jobs[0]?.here && jobs[0].fast || 1); then = now; if (!dt || open || mapOpen || !$('kit').hidden || $('dlg').open || busy) return;
  minute += dt; if (minute >= 1440) { minute -= 1440; day++; me.job.worked = false; }
  for (const k of NEEDS) me.needs[k] = Math.max(0, me.needs[k] - Data.DRAIN[k] * dt * (jobs[0]?.here && jobs[0].rest ? .1 : 1));
  if (visitor && (visitor.min -= dt) <= 0) { const n = friend(visitor.id); visitor = null; Flat.guest(null); note({ look: n.look, title: `${n.name} went home`, text: 'Thanks for having me!' }); }
  const j = jobs[0]; if (j?.here) { j.t += dt; if (j.t >= j.min) { jobs.shift(); finish(j); begin(); all(); } else $('queue').firstChild?.style.setProperty('--v', j.t / j.min * 100); }
  if (score() >= 65) { const c = today.find(q => q.id === 'mood'); if (c && c.done < c.goal) { bump('mood', dt); if (Math.floor(c.done) % 5 === 0 && Math.floor(c.done) !== c._s) { c._s = Math.floor(c.done); all(); } } }
  if (Math.floor(minute) !== shownMin) { shownMin = Math.floor(minute); const q = document.querySelector('[data-clock]'); if (q) q.textContent = time(); }
  meters();
  if (Data.seedOf(new Date()) !== seed) { seed = Data.seedOf(new Date()); if (today.some(c => c.claimed)) me.streak++; else me.streak = 0; today = Data.daily(); all(); }
}, 250);

/* ---- every piece on one page ---- */
function kit() {
  const n = folk[0], F = Data.moodOf, s = (t, body, note) => `<section><h2>${t}</h2>${note ? `<p>${note}</p>` : ''}${body}</section>`, look = { ...me.look }, c = Data.POOL;
  $('kit').innerHTML = `<header><h1>All UI pieces</h1><button class="btn main" data-a="play">${UI.gly('back')}<span>Back to the game</span></button></header><div data-sample>` +
    Object.entries(Icons.GROUPS).map(([t, l]) => s(t, `<div class="icons">${l.map(i => `<figure>${Icons.svg(i)}${Icons.name(i)}</figure>`).join('')}</div>`)).join('') +
    s('Colours', `<div class="sws">${[['Glass', '#3a2f3b'], ['Cream', '#fdf3e6'], ['Dusty pink', '#f3aaa3'], ['Good', '#a9c48a'], ['Getting low', '#eec27e'], ['Urgent', '#ee8f7c'], ['Gem blue', '#9fd3e6'], ['Ink', '#4b3832']].map(q => `<figure><i style="background:${q[1]}"></i>${q[0]}<br><small>${q[1]}</small></figure>`).join('')}</div>`) +
    s('Buttons', `<div class="shelf">${UI.button('Collect', { kind: 'main' })}${UI.button('Practise')}${UI.button('Not now', { kind: 'quiet' })}${UI.button('Gift', { icon: 'gift' })}${UI.button('Visit', { icon: 'visit', off: true })}${UI.travel('home')}${UI.travel('street')}</div>`) +
    s('Money and time', `<div class="shelf"><div class="glass" style="display:flex;padding:6px">${UI.counter('coin', me.coins, 'Coins')}${UI.counter('gem', me.gems, 'Gems')}</div><div class="glass clock" style="padding:6px 8px 6px 18px">${UI.speed(1, 'Fri 10:24')}</div>${UI.price(450, 'coin', true)}${UI.price(-60)}${UI.price(10, 'gem', true)}</div>`) +
    s('Needs', `<div class="shelf">${[['energy', 92], ['hunger', 70], ['hygiene', 48], ['fun', 30], ['social', 18], ['comfort', 6]].map(q => UI.need(...q)).join('')}</div>`, 'Green above 55%, yellow from 25%, red below that. A red icon wobbles to ask for attention.') +
    s('Mood', `<div class="shelf" style="gap:26px">${[92, 74, 55, 32, 12].map(v => UI.mood(v, { big: true })).join('')}</div>`, 'Mood is worked out from all six needs. The lowest need counts extra.') +
    s('Character and actions', `<div class="shelf"><div class="glass">${UI.character(me, 74)}</div><div class="shelf" style="gap:6px">${UI.queue([{ ...ACT.eat, icon: 'sandwich', doing: 'Eating a sandwich', key: 'a', t: 5, min: 12 }, { ...ACT.music, icon: 'music', key: 'b', t: 0 }])}</div>${UI.bubble('Yes! This is exactly what I wanted.')}${UI.doing('music', 'Playing guitar')}</div>`) +
    s('Lists that open on things', `<div class="cols">${['fridge', 'bed', 'desk'].map(k => `<div class="glass menu">${UI.menu(...MENU[k]())}</div>`).join('')}</div>`, 'Click the fridge, bed, phone or desk at home, or the counter in a shop, to open one.') +
    s('Daily challenge', `<div class="shelf" style="margin-bottom:14px"><div class="glass">${UI.dailyButton(today)}</div></div><div class="cols">${UI.challenge({ ...c[2], done: 1 })}${UI.challenge({ ...c[1], done: 60 })}${UI.challenge({ ...c[0], done: 2, claimed: true })}<div class="card">${UI.week(me.streak, 5)}</div></div>`) +
    s('Things in the hands', `<div class="icons figs">${[['Mobile', 'text'], ['Phone call', 'call'], ['Carrying food', 'food:cake'], ['Eating', 'bite:sandwich'], ['With a spoon', 'bite:hunger'], ['Cup of tea', 'mug'], ['Reading', 'book:garden'], ['TV remote', 'remote'], ['Watering', 'can'], ['Cooking', 'pan', 'NE'], ['Fridge', 'reach', 'NE'], ['Bouquet', 'flowers'], ['Brushing teeth', 'brush'], ['Guitar', 'guitar']].map(q => `<figure>${Flat.still(look, q[2] || 'SE', q[1])}${q[0]}</figure>`).join('')}</div>`, 'Any character from the creator can hold these, standing, walking or sitting.') +
    s('Neighbours chat', `<div class="shelf top"><div class="glass chat">${UI.chatBar(rooms())}</div><div class="glass chat open">${UI.chatRoom({ ...n, note: n.now }, rooms(), Talk.QUICK.one).replace('</ol>', UI.chatLog([{ me: 1, text: 'Want to come over?', time: '10:30' }, { look: n.look, text: 'On my way!', time: '10:31' }], n) + '</ol>')}</div></div>`, 'Closed it is a narrow bar of faces. A number shows new messages, a green dot shows who is around.') +
    s('Neighbours', `<div class="cols">${UI.neighbour(n, true)}${UI.neighbour(folk[4])}${UI.neighbour(folk[6])}</div>`) +
    s('Profile: job, hobbies and properties', `<div class="cols">${UI.job(me.job)}<div class="card">${UI.career(me.job)}</div><div class="card"><ul class="feel">${Data.feelings(me.needs).map(UI.feeling).join('')}</ul></div>${me.hobbies.slice(0, 3).map(UI.hobby).join('')}${me.places.map(UI.property).join('')}</div>`) +
    s('Messages', `<div class="shelf top">${UI.toast({ key: 'x', look: n.look, title: 'Juno stopped by', text: 'They left a drawing for you.', btn: ['Say thanks', 'nchat', n.id] })}${UI.toast({ key: 'y', icon: 'trophy', title: 'All three done!', text: 'See you tomorrow for more.' })}</div>`) + '</div>';
}
function route() { const on = location.hash === '#components'; on ? City.halt() : City.start(); if (on) kit(); else $('kit').innerHTML = ''; $('kit').hidden = !on; $('hud').inert = on; if (on) $('kit').querySelector('button').focus({ preventScroll: true }); }
addEventListener('hashchange', route);

const sizes = new ResizeObserver(fit); sizes.observe($('game'));
Flat.mount($('home'), me.look); City.mount($('street'), { ...me.look, expr: Data.EXPR[Data.moodOf(score())] }); Inside.mount($('room')); City.move($('around')); City.ready(4000).then(() => $('around').classList.add('up')); pins();
roll.coin = me.coins; roll.gem = me.gems;
bar(); chat(); $('home').append(tag); Flat.mood(Data.EXPR[Data.moodOf(score())]); fit(); all(); meters(); route(); Flat.moved();
setTimeout(() => note({ icon: 'home', title: 'Everything here works', text: 'Click things to use them, or the floor to walk. The door leads to town.' }), 700);
setTimeout(() => chats.juno || note({ look: friend('juno').look, title: 'Juno stopped by', text: 'They left a drawing for you.', btn: ['Say thanks', 'thanks', 'juno'] }, true), 9000);
}
