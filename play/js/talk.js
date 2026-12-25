/* What neighbours say in the live chat. Everything here is scripted: Talk.answer picks a line from what the player wrote.
   A real multiplayer chat would replace Talk.answer and Talk.live with messages from a server; the chat itself stays the same. */
(function (root) {
/* the first match wins */
const TOPICS = [
  ['come', /come over|visit|my place|hang ?out|drop by/i], ['thanks', /thank|cheers|drawing/i], ['bye', /bye|good ?night|see you|later/i], ['doing', /doing|up to|busy|what'?s up|sup\b/i], ['how', /how are|how's|you ok|feeling/i],
  ['coffee', /coffee|latte|cafe|slow drip/i], ['food', /food|cook|curry|eat|hungry|dinner|lunch|bread|cake/i], ['read', /book|read|library/i], ['music', /music|guitar|song|band/i], ['plants', /plant|garden|flower|water/i], ['film', /film|movie|cinema|theatre|tonight/i], ['work', /work|job|money|coins/i], ['hi', /\b(hi|hey|hello|yo|morning|evening|afternoon)\b/i]
];
const ANY = {
  thanks: ['Any time!', 'Happy to help.', 'That is what neighbours are for.'], bye: ['See you around!', 'Take care!', 'Bye! Water your plants.'], how: ['Pretty good, thanks. You?', 'A bit tired, but happy.', 'Great, now that you wrote!'],
  coffee: ['Slow Drip in ten minutes?', 'Always yes to coffee.', 'Their latte is worth every coin.'], food: ['Now I am hungry.', 'Save me a plate!', 'Is that curry I can smell from here?'], read: ['The Midnight Cat. Read it, trust me.', 'I am two chapters from the end. No spoilers!'], music: ['I can hear your guitar from here. It is getting good!', 'Play something for us at the next street party.'],
  plants: ['My fern is finally happy again.', 'Talk to your plants. It works.'], film: ['The Luna has The Midnight Cat on tonight.', 'I will bring the popcorn.'], work: ['Do not work too late!', 'Payday is the best day.'], hi: ['Hey, Aarav!', 'Hi there!', 'Oh, hello neighbour!'],
  come: ['On my way!', 'Yes please! Putting my shoes on.'], other: ['Ha, really?', 'Tell me more next time we meet.', 'I was just thinking the same.', 'Good point!']
};
/* each neighbour's own lines come first */
const OWN = {
  juno: { hi: 'Hi! I am covered in paint, as usual.', other: 'That would make a lovely painting.', live: ['The light on the lake is perfect today.', 'Does anyone have a spare canvas?', 'I drew all your front doors this week.'] },
  theo: { hi: 'Hey. One second, saving my work.', other: 'Logical. I like it.', live: ['Slow Drip has free wifi again!', 'My code works and I do not know why.', 'Who else is still awake after midnight?'] },
  amira: { hi: 'Hello! Quietly, I am in the library.', other: 'I read something about that once.', live: ['New books at the library this morning.', 'Book club is on Sunday. Bring biscuits.', 'Found a bookmark with a cat on it. Yours?'] },
  otto: { hi: 'Morning! Bread is in the oven.', other: 'You need a cinnamon roll.', live: ['Fresh rolls at Little Crumb in ten minutes.', 'Too many buns. Come and take some!', 'Who ordered the cake with the cat on it?'] },
  wren: { hi: 'Hello, you!', live: [] }, kai: { hi: 'Hey, hey!', live: [] },
  sol: { hi: 'Hi! I am new here, nice to meet you.', other: 'I am still learning how things work here.', live: ['Which box did I put the kettle in?', 'Is there a good walk near the park?', 'Everyone here is so friendly.'] }
};
let turn = 0;
const topic = text => (TOPICS.find(t => t[1].test(text)) || ['other'])[0];
function answer(n, text) { const k = topic(text), l = [OWN[n.id]?.[k], ...(ANY[k] || [])].filter(Boolean); return { topic: k, text: k === 'doing' ? `Right now? ${n.now}.` : l[turn++ % l.length] }; }
/* one line of street gossip; said holds what was already used */
function live(folk, said) { const l = folk.filter(n => n.on).flatMap(n => OWN[n.id].live.map(t => [n.id, t])).filter(q => !said.has(q[1])); if (!l.length) return null; const q = l[Math.floor(Math.random() * l.length)]; said.add(q[1]); return q; }
const QUICK = { all: ['Hello, everyone!', 'Anyone up for coffee?', 'What is on tonight?'], one: ['Hi!', 'What are you up to?', 'Want to come over?'] };
/* what was said before the demo starts: [who, text, time] */
const START = {
  all: [['otto', 'Fresh bread at Little Crumb today!', '09:40'], ['theo', 'Saving a table at Slow Drip.', '10:02'], ['sol', 'Hello street! I just moved in.', '10:15']],
  juno: [['me', 'How is the new painting going?', 'Thu'], ['juno', 'Nearly done! I left a little drawing at your door.', '10:20']], theo: [['theo', 'Did you finish that advert?', 'Thu'], ['me', 'Almost. Two more scenes.', 'Thu']],
  amira: [['amira', 'Your book is due back on Sunday.', 'Wed']], otto: [], wren: [['wren', 'Going to bed. Water my roses?', '09:55']], kai: [], sol: []
};
const api = { answer, topic, live, QUICK, START };
if (typeof module !== 'undefined') module.exports = api; else root.Talk = api;
})(typeof window !== 'undefined' ? window : globalThis);
