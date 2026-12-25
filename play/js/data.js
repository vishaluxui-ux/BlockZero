/* BlockZero sample data and rules for the UI: the player, neighbours, actions, mood and the daily challenge.
   Plain data only. Swap these objects for the real game state; the components in ui.js do not change. */
(function (root) {
const C = typeof module !== 'undefined' ? require('../../src/chibi.js') : root.Chibi, P = C.PRESETS, who = n => P.find(p => p.name === n);

const NEEDS = ['energy', 'hunger', 'hygiene', 'fun', 'social', 'comfort'];
/* points lost per game minute */
const DRAIN = { energy: .05, hunger: .08, hygiene: .04, fun: .06, social: .05, comfort: .05 };
const FEEL = { energy: ['Sleepy', 'Wide awake'], hunger: ['Peckish', 'Well fed'], hygiene: ['Needs a wash', 'Fresh and clean'], fun: ['Bored', 'Having fun'], social: ['Lonely', 'Good company'], comfort: ['Achy', 'Comfy'] };
const level = v => v < 25 ? 'low' : v < 55 ? 'mid' : 'good';

/* mood comes from all six needs, and the worst one counts extra */
const MOODS = [['inspired', 85], ['happy', 68], ['fine', 45], ['low', 25], ['miserable', 0]];
const moodScore = n => { const v = NEEDS.map(k => n[k]); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * .75 + Math.min(...v) * .25); };
const moodOf = score => MOODS.find(m => score >= m[1])[0];
const EXPR = { inspired: 'joy', happy: 'smile', fine: 'calm', low: 'sleepy', miserable: 'sleepy' };
const feelings = n => NEEDS.map(k => ({ k, v: n[k] })).filter(q => q.v < 55 || q.v >= 75).sort((a, b) => a.v - b.v).map(q => ({ ...q, good: q.v >= 75, text: FEEL[q.k][q.v >= 75 ? 1 : 0] }));

const player = () => ({
  look: { ...C.DEFAULT, name: 'Aarav', age: 24, career: 'none', carry: false, skin: C.SKIN[4], hair: 'tousled', hairC: C.HAIRC[0], top: 'tee', topC: C.CLOTH[1], bottom: 'trousers', bottomC: C.CLOTH[9], shoes: 'sneakers', shoesC: C.CLOTH[0], expr: 'smile' },
  traits: ['Night owl', 'Workaholic', 'Foodie'], coins: 24850, gems: 320, level: 8, xp: 640, streak: 12,
  needs: { energy: 62, hunger: 84, hygiene: 91, fun: 48, social: 35, comfort: 75 },
  job: { title: 'Junior UI animator', at: 'Paperclip Co', pay: 450, hours: '10:00 to 18:00', days: 'Monday to Friday', perf: 72, path: ['Intern', 'Junior UI animator', 'UI animator', 'Senior animator', 'Studio lead'], step: 1, worked: false },
  hobbies: [{ id: 'music', name: 'Guitar', lvl: 4, xp: 60 }, { id: 'cooking', name: 'Cooking', lvl: 3, xp: 35 }, { id: 'garden', name: 'Gardening', lvl: 2, xp: 80 }, { id: 'painting', name: 'Painting', lvl: 1, xp: 15 }],
  places: [{ id: 'cottage', name: 'Blue roof cottage', kind: 'Home, four rooms', worth: 180000, home: true, art: 'cottage' }, { id: 'beach', name: 'Beach plot', kind: 'Empty land, ready to build', worth: 42000, art: 'land-beach' }],
  ledger: [['work', 'Shift at Paperclip Co', 450, 'coin'], ['coffee', 'Coffee at Slow Drip', -45, 'coin'], ['build', 'Leafy ceiling fan', -320, 'coin'], ['streak', '10-day streak bonus', 25, 'gem'], ['garden', 'Sold home-grown tomatoes', 80, 'coin']]
});

const TIERS = [['New face', 0], ['Friendly', 20], ['Friend', 40], ['Close friend', 65], ['Best friend', 88]];
const tier = f => [...TIERS].reverse().find(t => f >= t[1])[0];
const neighbours = () => [
  { id: 'juno', f: 78, at: 'Balcony apartments', now: 'At home, sketching', on: true, likes: 'painting' },
  { id: 'theo', f: 66, at: 'Row houses', now: 'Coding at Slow Drip', on: true, likes: 'coffee' },
  { id: 'amira', f: 52, at: 'Bungalow', now: 'At the library', on: true, likes: 'reading' },
  { id: 'otto', f: 44, at: 'Above Little Crumb', now: 'Baking bread', on: true, likes: 'cooking' },
  { id: 'wren', f: 31, at: 'Petal Post, upstairs', now: 'Phone on silent', on: false, likes: 'garden' },
  { id: 'kai', f: 22, at: 'Terrace house', now: 'Out, phone switched off', on: false, likes: 'music' },
  { id: 'sol', f: 8, at: 'Container homes', now: 'Unpacking boxes', on: true, likes: 'walk' }
].map(n => { const look = P.find(p => p.name.toLowerCase() === n.id); return { ...n, look: { ...look, carry: false }, name: look.name, traits: look.traits }; });
const GIFTS = [{ id: 'coffee', name: 'Bag of coffee', cost: 60, f: 6 }, { id: 'garden', name: 'Little pot plant', cost: 120, f: 9 }, { id: 'record', name: 'Vinyl record', cost: 300, f: 14 }];

/* only when one was bought at the florist */
const BOUQUET = { id: 'flowers', name: 'Bouquet', cost: 0, f: 14 };

/* what the player can do. use: the thing in the home it is done with (js/flat.js); pose: how it looks; on: what switches on meanwhile;
   then: where to go next, with carry in the hands; hold: what is in the hands meanwhile (HOLD in js/flat.js);
   give: needs gained; min: game minutes; ev: the event the daily challenge listens for */
const ACT = {
  eat: { doing: 'Eating', at: 'home', use: 'fridge', then: 'table', pose: 'table', on: ['fridge'], ev: 'meal' },
  tea: { icon: 'coffee', doing: 'Having a cup of tea', at: 'home', use: 'table', pose: 'table', hold: 'mug', min: 10, give: { comfort: 16, energy: 4 }, ev: 'sit', line: 'Tea makes everything better.' },
  cook: { icon: 'cooking', doing: 'Cooking', at: 'home', use: 'cooker', on: ['cooker', 'hood'], hold: 'pan', min: 25, give: { fun: 10, energy: -4 }, ev: 'cook', hobby: 'cooking' },
  nap: { doing: 'Taking a nap', at: 'home', use: 'bed', pose: 'bed', min: 40, give: { energy: 35, comfort: 12 }, ev: 'nap', rest: 1 },
  sleep: { icon: 'nap', doing: 'Fast asleep', at: 'home', use: 'bed', pose: 'bed', min: 480, fast: 14, give: { energy: 100, comfort: 40, hunger: -25 }, ev: 'nap', rest: 1 },
  shower: { doing: 'In the shower', at: 'home', use: 'shower', pose: 'shower', on: ['shower'], min: 15, give: { hygiene: 60, comfort: 6 }, ev: 'wash' },
  music: { doing: 'Playing guitar', at: 'home', use: 'guitar', pose: 'guitar', min: 25, give: { fun: 32, energy: -4 }, ev: 'hobby', hobby: 'music' },
  phone: { doing: 'On the phone', at: 'home', use: 'phone', then: 'rug', carry: 'text', hold: 'call', min: 15, give: { social: 28, fun: 6 }, ev: 'call' },
  scroll: { icon: 'phone', doing: 'Scrolling on the phone', at: 'home', use: 'phone', then: 'sofa', pose: 'sofa', carry: 'text', hold: 'text', min: 15, give: { fun: 14, comfort: 8 }, ev: 'scroll', line: 'Just one more cat video.' },
  read: { icon: 'reading', doing: 'Reading', at: 'home', use: 'books', then: 'bean', pose: 'bean', min: 25, give: { fun: 22, comfort: 14 }, ev: 'read', line: 'I did not see that ending coming.' },
  brush: { icon: 'hygiene', doing: 'Brushing teeth', at: 'home', use: 'basin', on: ['basin'], hold: 'brush', min: 5, give: { hygiene: 14 }, ev: 'wash', line: 'Minty!' },
  desk: { doing: 'Freelancing', at: 'home', use: 'desk', pose: 'desk', on: ['laptop', 'dlamp'], min: 40, give: { energy: -14, fun: -8, comfort: -4 }, coins: 180, ev: 'work' },
  gig: { icon: 'desk', doing: 'Drawing a logo', at: 'home', use: 'desk', pose: 'desk', on: ['laptop', 'dlamp'], min: 18, give: { energy: -6, fun: -3 }, coins: 70, ev: 'work' },
  comfort: { doing: 'Relaxing', at: 'home', use: 'sofa', pose: 'sofa', min: 20, give: { comfort: 32, energy: 6 }, ev: 'sit' },
  tv: { doing: 'Watching a show', at: 'home', use: 'sofa', pose: 'sofa', hold: 'remote', on: ['tv'], min: 30, give: { fun: 26, comfort: 12 }, ev: 'tv' },
  garden: { doing: 'Watering the plants', at: 'home', use: 'plant', hold: 'can', min: 12, give: { fun: 14, comfort: 4 }, ev: 'hobby', hobby: 'garden' },
  painting: { doing: 'Painting the view', at: 'home', min: 25, give: { fun: 26 }, ev: 'hobby', hobby: 'painting' },
  /* in the town */
  chat: { doing: 'Chatting', at: 'street', min: 15, give: { social: 26, fun: 8 }, ev: 'chat' },
  pray: { icon: 'comfort', doing: 'Sitting quietly', at: 'street', min: 12, give: { comfort: 20, energy: 6 }, ev: 'sit', line: 'So peaceful here.' },
  view: { icon: 'happy', doing: 'Enjoying the view', at: 'street', min: 10, give: { fun: 18, comfort: 8 }, ev: 'view', line: 'I could look at this all day.' },
  bell: { icon: 'visit', doing: 'Ringing the bell', at: 'street', min: 4, ev: 'bell', line: 'Nobody home. Maybe later.' },
  /* inside the places. carry and hold are what is in the hands, then is where it is taken: table is the nearest dining table; face: which way to turn */
  latte: { icon: 'coffee', doing: 'Sipping a latte', at: 'room', then: 'table', carry: 'mug', hold: 'mug', min: 12, give: { energy: 22, hunger: 8, fun: 6 }, coins: -45, why: 'Latte', ev: 'coffee', line: 'Perfect foam.' },
  slice: { icon: 'cake', doing: 'Eating cake', at: 'room', then: 'table', carry: 'food:cake', hold: 'bite:cake', min: 10, give: { hunger: 26, fun: 8 }, coins: -30, why: 'Slice of cake', ev: 'snack', line: 'So good!' },
  lunch: { icon: 'sandwich', doing: 'Having lunch', at: 'room', then: 'table', carry: 'food:sandwich', hold: 'bite:sandwich', min: 14, give: { hunger: 40, comfort: 6 }, coins: -40, why: 'Sandwich', ev: 'snack', line: 'That hit the spot.' },
  loaf: { icon: 'bag', doing: 'Buying bread for home', at: 'room', min: 4, give: { fun: 3 }, coins: -25, why: 'Loaf of bread', ev: 'shop', stock: 'sandwich', line: 'Two sandwiches for later.' },
  bouquet: { face: 'SW', icon: 'gift', doing: 'Choosing a bouquet', at: 'room', hold: 'flowers', min: 6, give: { fun: 6 }, coins: -45, why: 'Bouquet', ev: 'shop', item: 'flowers', line: 'Someone will love these.' },
  posy: { face: 'SW', icon: 'garden', doing: 'Picking flowers', at: 'room', hold: 'flowers', min: 6, give: { fun: 20, comfort: 6 }, coins: -25, why: 'Flowers for yourself', ev: 'shop', line: 'Treating myself!' },
  arrange: { face: 'SW', icon: 'garden', doing: 'Making a bouquet', at: 'room', hold: 'flowers', min: 18, give: { fun: 12, energy: -4 }, coins: 40, why: 'Helped at Petal Post', ev: 'hobby', hobby: 'garden', line: 'The florist loves it!' },
  smell: { icon: 'happy', doing: 'Smelling the flowers', at: 'room', min: 5, give: { fun: 10, comfort: 6 }, ev: 'view', line: 'Mmm, jasmine.' },
  feed: { icon: 'juice', doing: 'Feeding the duck', at: 'room', hold: 'food:sandwich', min: 8, give: { fun: 16 }, ev: 'view', line: 'Quack!' },
  wish: { icon: 'coin', doing: 'Making a wish', at: 'room', min: 4, give: { fun: 12 }, coins: -1, why: 'Coin in the fountain', ev: 'view', line: 'I cannot tell you, or it will not come true.' },
  slide: { icon: 'fun', doing: 'Down the slide', at: 'room', min: 10, give: { fun: 28, energy: -5 }, ev: 'view', line: 'Wheee! Again!' },
  swing: { icon: 'fun', doing: 'On the swing', at: 'room', min: 12, give: { fun: 26, energy: -3 }, ev: 'view', line: 'Higher!' },
  picnic: { icon: 'sandwich', doing: 'Having a picnic', at: 'room', hold: 'bite:sandwich', min: 15, give: { hunger: 24, comfort: 14, fun: 8 }, ev: 'snack', line: 'Food tastes better outside.' },
  flowers: { icon: 'garden', doing: 'Watering the flowers', at: 'room', hold: 'can', min: 12, give: { fun: 14, comfort: 4 }, ev: 'hobby', hobby: 'garden', line: 'The park says thank you.' },
  rest: { icon: 'comfort', doing: 'Sitting down', at: 'room', min: 12, give: { comfort: 26, energy: 6 }, ev: 'sit', line: 'Nice spot.' },
  film: { doing: 'Watching The Midnight Cat', at: 'room', min: 45, give: { fun: 45, comfort: 12 }, coins: -120, why: 'Film at the Luna', ev: 'film', line: 'What a twist!' },
  popcorn: { icon: 'film', doing: 'Buying popcorn', at: 'room', min: 5, give: { hunger: 12, fun: 8 }, coins: -20, why: 'Popcorn', ev: 'snack', line: 'Half gone already.' },
  groceries: { icon: 'bag', doing: 'Buying groceries', at: 'room', min: 6, coins: -60, why: 'Groceries', ev: 'shop', stock: 'all', line: 'The fridge at home is full again.' },
  fruit: { face: 'SW', icon: 'apple', doing: 'Eating an apple', at: 'room', hold: 'bite:apple', min: 5, give: { hunger: 14, energy: 3 }, coins: -5, why: 'Apple', ev: 'snack', line: 'Crunchy!' },
  trains: { icon: 'fun', doing: 'Playing with the trains', at: 'room', hold: 'reach', min: 12, give: { fun: 28 }, ev: 'view', line: 'Choo choo!' },
  teddy: { icon: 'gift', doing: 'Hugging the giant teddy', at: 'room', hold: 'reach', min: 5, give: { comfort: 18, fun: 8 }, ev: 'view', line: 'So fluffy.' },
  water: { face: 'SW', icon: 'juice', doing: 'Drinking water', at: 'room', hold: 'mug', min: 4, give: { energy: 6, comfort: 3 }, ev: 'snack', line: 'Refreshing.' },
  checkup: { icon: 'heart', doing: 'Having a check-up', at: 'room', min: 14, give: { energy: 14, hygiene: 10, comfort: 8 }, coins: -60, why: 'Check-up', ev: 'view', line: 'Fit as a fiddle.' },
  lostcat: { icon: 'heart', doing: 'Asking about a lost cat', at: 'room', min: 8, give: { social: 14, fun: 6 }, ev: 'chat', line: 'They found the cat! It was asleep in the cell.' },
  line: { icon: 'work', doing: 'Packing boxes', at: 'room', hold: 'reach', min: 30, give: { energy: -10, fun: -4 }, coins: 110, why: 'Packing at Button Works', ev: 'work', line: 'Forty boxes, all taped.' },
  shift: { icon: 'work', doing: 'At work', at: 'room', hold: 'type', min: 60, give: { energy: -22, fun: -12, social: 8, hunger: -8 }, ev: 'work', shift: true, line: 'Shift done. Home time!' },
  work: { doing: 'At work', at: 'any', use: 'door', away: 1, min: 60, give: { energy: -22, fun: -12, social: 8, hunger: -8 }, ev: 'work', shift: true }
};
/* the town's places: name and icon. room: the inside that opens (js/inside.js); live: who lives there */
const TOWN = {
  office: ['Paperclip Co', 'work', 'office'], theatre: ['Luna theatre', 'film', 'theatre'], factory: ['Button Works', 'build', 'factory'], park: ['Park', 'bench', 'garden'], garden: ['Garden park', 'garden', 'garden'], coffee: ['Slow Drip', 'coffee', 'coffee'], bakery: ['Little Crumb', 'cake', 'bakery'], toys: ['Tin Robot', 'fun', 'toys'],
  grocery: ['Green Basket', 'bag', 'grocery'], clinic: ['Clinic', 'heart', 'clinic'], florist: ['Petal Post', 'garden', 'florist'], hospital: ['Hospital', 'heart', 'hospital'], police: ['Police station', 'level', 'police']
};
const LIVE = { juno: 'flats', theo: 'rowhouses', amira: 'bungalow', otto: 'bakery', wren: 'florist', kai: 'terrace', sol: 'containers' };
/* the fridge: n is how many are left */
const food = () => [
  { id: 'hunger', name: 'Home-cooked curry', doing: 'Eating curry', n: 1, min: 20, give: { hunger: 48, comfort: 6 }, home: 1 }, { id: 'sandwich', name: 'Sandwich', doing: 'Eating a sandwich', n: 3, min: 12, give: { hunger: 28 } },
  { id: 'apple', name: 'Apple', doing: 'Eating an apple', n: 4, min: 6, give: { hunger: 14, energy: 3 } }, { id: 'cake', name: 'Slice of cake', doing: 'Eating cake', n: 2, min: 8, give: { hunger: 18, fun: 10 } }, { id: 'juice', name: 'Orange juice', doing: 'Drinking juice', n: 3, min: 5, give: { hunger: 6, energy: 10 } }
];
const SHOPPING = 80;
const BOOKS = [{ id: 'mystery', name: 'The Midnight Cat', note: 'A mystery', give: { fun: 26, comfort: 12 } }, { id: 'cooking', name: 'One Pot Wonders', note: 'Teaches cooking', give: { fun: 12 }, hobby: 'cooking' }, { id: 'garden', name: 'Happy Houseplants', note: 'Teaches gardening', give: { fun: 12 }, hobby: 'garden' }];

/* ---- daily challenge: the UTC date is the seed, so everyone gets the same three on the same day ---- */
const POOL = [
  { id: 'meal', icon: 'eat', name: 'Home cook', text: 'Eat 2 things from your fridge', goal: 2, coins: 200, gems: 0, xp: 40 },
  { id: 'mood', icon: 'happy', name: 'Good vibes', text: 'Keep mood above 65% for 1 hour', goal: 60, unit: 'min', coins: 500, gems: 10, xp: 80 },
  { id: 'chat', icon: 'chat', name: 'Say hello', text: 'Chat with 3 neighbours', goal: 3, coins: 250, gems: 5, xp: 60 },
  { id: 'hobby', icon: 'music', name: 'Practice makes perfect', text: 'Practise any hobby twice', goal: 2, coins: 200, gems: 5, xp: 50 },
  { id: 'work', icon: 'desk', name: 'Payday', text: 'Finish 2 jobs or shifts', goal: 2, coins: 350, gems: 0, xp: 60 },
  { id: 'walk', icon: 'walk', name: 'Fresh air', text: 'Go for 2 strolls', goal: 2, coins: 150, gems: 5, xp: 40 },
  { id: 'gift', icon: 'gift', name: 'Little surprise', text: 'Give a neighbour a gift', goal: 1, coins: 150, gems: 10, xp: 50 },
  { id: 'coffee', icon: 'coffee', name: 'Coffee run', text: 'Buy 2 coffees at Slow Drip', goal: 2, coins: 180, gems: 0, xp: 30 },
  { id: 'read', icon: 'reading', name: 'Bookworm', text: 'Finish 1 book from your shelf', goal: 1, coins: 150, gems: 5, xp: 40 }
];
const seedOf = d => d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
function daily(date = new Date()) {
  let a = seedOf(date); const rnd = () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const p = [...POOL]; for (let i = p.length - 1; i; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p.slice(0, 3).map(c => ({ ...c, done: 0, claimed: false }));
}
const untilReset = (now = new Date()) => { const m = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now) / 60000); return `${Math.floor(m / 60)}h ${m % 60}m`; };

const api = { NEEDS, DRAIN, level, MOODS, moodScore, moodOf, EXPR, feelings, player, neighbours, tier, TIERS, GIFTS, BOUQUET, ACT, TOWN, LIVE, food, SHOPPING, BOOKS, POOL, daily, seedOf, untilReset };
if (typeof module !== 'undefined') module.exports = api; else root.Data = api;
})(typeof window !== 'undefined' ? window : globalThis);
