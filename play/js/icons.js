/* BlockZero UI icons: hand-drawn stickers on a 64 x 64 canvas, plus plain line glyphs on 24 x 24.
   Icons.svg('coin') gives an illustrated icon with the cream sticker edge that keeps the brown ink readable on dark glass.
   Icons.svg('coin', { edge: false }) leaves the edge out, for pale surfaces. Icons.glyph('close') follows the text colour.
   No DOM needed, so it runs in the page or in Node. */
(function (root) {
const C = typeof module !== 'undefined' ? require('../../src/chibi.js') : root.Chibi;
const { INK, mix, dk, lt } = C.lib, CREAM = '#fff6e9';
const PAL = { coin: '#eec27e', gem: '#8dc3d6', pink: '#e5a3a5', rose: '#d98d94', brick: '#c9766a', sage: '#a9b98a', leaf: '#7f9b7c', teal: '#6fa9a5', sky: '#a5cfe0', blue: '#7fa3bf', lilac: '#b3a0c0', plum: '#8a7393', wood: '#c99a72', brown: '#96694a', cream: '#fdf0dc', paper: '#fffaf0', skin: '#f3c9a8', grey: '#cfd3da', dark: '#5c5358' };
const P = PAL;

/* ---- shapes as path text ---- */
const circ = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 1 ${2 * r} 0a${r} ${q} 0 1 1 ${-2 * r} 0Z`;
const rect = (x, y, w, h, r = 4) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const star = (x, y, r, k = .5, n = 5, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z';
const heart = (x, y, s) => `M${x} ${y + s * .85}C${x - s * 1.5} ${y - s * .05} ${x - s * .95} ${y - s} ${x - s * .42} ${y - s * .85}C${x - s * .15} ${y - s * .78} ${x} ${y - s * .55} ${x} ${y - s * .4}C${x} ${y - s * .55} ${x + s * .15} ${y - s * .78} ${x + s * .42} ${y - s * .85}C${x + s * .95} ${y - s} ${x + s * 1.5} ${y - s * .05} ${x} ${y + s * .85}Z`;

/* ---- one filled part: ink line outside, cel shade down the left side ----
   s(path, fill, inner art, { sh: shade offset }); l(path, colour, width) is an open ink line that also gets the sticker edge */
const s = (d, f, inner = '', o = {}) => ({ d, f, inner, ...o });
const l = (d, c = INK, w = 3) => ({ d, c, w, open: 1 });
const t = (d, c = INK, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c) => `<path d="${d}" fill="${c}"/>`;
const eyes = (y = 31, a = 23, b = 41) => fill(circ(a, y, 2.7, 3.7) + circ(b, y, 2.7, 3.7), INK) + fill(circ(a + .9, y - 1.4, .9) + circ(b + .9, y - 1.4, .9), '#fff');
const blush = (c = '#e88a78') => `<g opacity=".6">${fill(circ(16, 38, 4.4, 2.8) + circ(48, 38, 4.4, 2.8), c)}</g>`;
const face = (c, inner, extra = []) => [s(circ(32, 33, 25), c, blush() + inner), ...extra];

const ART = {
  /* money and progress */
  coin: ['Coins', [s(circ(32, 32, 25), P.coin, t(circ(32, 32, 18), dk(P.coin, .3), 2.4) + fill(star(32, 32.500, 11.500, .52), lt(P.coin, .6)) + t(star(32, 32.500, 11.500, .52), dk(P.coin, .45), 2) + t('M43 14Q50 19 52 27', '#fff6dc', 3.400))]],
  coins: ['Pile of coins', [s(circ(24, 48, 17, 8), P.coin, ''), s(circ(24, 41, 17, 8), P.coin), s(circ(24, 34, 17, 8), P.coin, t(circ(24, 34, 9, 3.6), dk(P.coin, .35), 2)), s(circ(45, 40, 14), P.coin, fill(star(45, 40.5, 7), lt(P.coin, .6)) + t(star(45, 40.5, 7), dk(P.coin, .45), 1.8))]],
  gem: ['Gems', [s('M18 11H46L58 26L32 56L6 26Z', P.gem, fill('M18 11L22 26H6Z', mix(P.gem, '#5d6fa0', .3)) + fill('M22 26H42L32 56Z', lt(P.gem, .4)) + fill('M18 11H46L42 26H22Z', lt(P.gem, .7)) + fill('M42 26H58L32 56Z', P.gem) + t('M6 26H58M18 11L22 26L32 56L42 26L46 11', dk(P.gem, .5), 2), { sh: 0 })]],
  level: ['Level', [s(star(32, 34, 28, .56), P.coin, t('M36 16L39 24L46 26', '#fff6dc', 3.200))]],
  trophy: ['Trophy', [l('M17 16H8C7 28 13 33 21 34M47 16H56C57 28 51 33 43 34', INK, 9), l('M17 16H8C7 28 13 33 21 34M47 16H56C57 28 51 33 43 34', P.coin, 4), s('M28 38H36V49H28Z', P.coin), s('M16 9H48C49 28 44 41 32 41C20 41 15 28 16 9Z', P.coin, fill(star(32, 23, 8), lt(P.coin, .7)) + t(star(32, 23, 8), dk(P.coin, .45), 1.800)), s(rect(19, 48, 26, 9, 3), P.brown)]],
  streak: ['Streak', [s('M33 5C36 16 50 22 51 38C52 51 43 59 32 59C21 59 12 51 13 39C14 31 19 28 20 20C25 22 27 26 27 29C32 24 34 14 33 5Z', '#e58d63', fill('M33 30C35 37 42 40 41 48C41 54 37 58 32 58C26 58 22 54 23 47C24 42 29 42 33 30Z', '#f7d98f'))]],

  /* needs */
  energy: ['Energy', [s('M37 5L13 36H28L24 59L51 26H35Z', '#f0c65f', t('M34 15L23 30', '#fff6dc', 3.200))]],
  hunger: ['Hunger', [l('M23 8Q19 12 23 16T23 23M33 5Q29 10 33 14T33 21M43 8Q39 12 43 16T43 23', '#e9d6cf', 3), s(circ(32, 31, 25, 9), '#f2cd8a', fill(circ(22, 31, 5, 3), P.brick) + fill(circ(33, 28, 5, 3), P.leaf) + fill(circ(42, 32, 5, 3), P.paper) + fill(circ(31, 35, 4, 2.4), '#e58d63')), s('M6 32C8 38 56 38 58 32C58 46 51 57 40 57H24C13 57 6 46 6 32Z', P.teal, t('M11 44Q32 51 53 44', lt(P.teal, .6), 3))]],
  hygiene: ['Hygiene', [s(circ(47, 17, 9), P.sky, t('M44 13Q46 11 49 11.500', '#fff', 2.400)), s(circ(28, 13, 5.5), P.sky), s(rect(7, 29, 48, 27, 11), P.pink, t(rect(15, 36, 32, 13, 6), dk(P.pink, .22), 2.2) + t('M42 33H47Q51 34 51 38', '#fff', 3)), s(circ(17, 30, 8), P.paper), s(circ(30, 27, 9.5), P.paper, '')]],
  fun: ['Fun', [l('M32 20V13Q32 8 38 8', INK, 3), s('M18 19H46C56 19 60 34 59 46C58 56 50 56 46 49L42 44H22L18 49C14 56 6 56 5 46C4 34 8 19 18 19Z', P.lilac, t('M19 27V38M13.500 32.500H24.500', P.paper, 4.600) + fill(circ(43, 29, 3.4), P.coin) + fill(circ(49, 35, 3.4), P.brick) + fill(circ(37.5, 35, 3.4), P.teal))]],
  social: ['Social', [s('M25 8H46C54 8 59 13 59 21C59 29 54 34 47 34L48 43L38 34H25C18 34 14 29 14 21C14 13 18 8 25 8Z', P.sky), s('M15 24H37C44 24 49 29 49 37C49 45 44 50 37 50H27L16 59L17 50C9 50 5 45 5 37C5 29 9 24 15 24Z', P.pink, fill(heart(27, 37, 9), P.paper))]],
  comfort: ['Comfort', [s('M14 34V22C14 12 21 8 32 8C43 8 50 12 50 22V34Z', P.sage, t('M32 9V34', dk(P.sage, .28), 2.200)), s(rect(13, 32, 38, 15, 5), lt(P.sage, .3)), l('M15 54V59M49 54V59', INK, 5), s('M5 34C5 27 16 27 16 34V45H48V34C48 27 59 27 59 34V50Q59 55 54 55H10Q5 55 5 50Z', P.sage)]],

  /* moods: one face for each, best to worst */
  inspired: ['Inspired', face('#f3d07c', fill(star(23, 30, 7, .46), INK) + fill(star(41, 30, 7, .46), INK) + fill('M22 40H42C42 49 37 52 32 52C27 52 22 49 22 40Z', '#8c4a46') + fill('M27 49Q32 45 37 49Q35 52 32 52Q29 52 27 49Z', '#e79a93'), [s(star(54, 11, 9, .4, 4), P.paper, '', { sh: 0 })])],
  happy: ['Happy', face('#c9d391', eyes() + t('M22 40Q32 50 42 40', INK, 3))],
  fine: ['Fine', face('#a9d0c8', eyes() + t('M25 43H39', INK, 3))],
  low: ['Low', face('#a9bcd8', eyes(33) + t('M17 26L26 24M47 26L38 24M24 46Q32 39 40 46', INK, 3))],
  miserable: ['Miserable', face('#c3aecb', t('M18 31Q23 35 28 31M36 31Q41 35 46 31M24 47Q28 42 32 46T40 46', INK, 3) + fill('M18 36Q13 44 18 46Q23 44 18 36Z', '#8fc4e6'))],

  /* places */
  home: ['Home', [s(rect(42, 9, 9, 18, 2), P.brown), s('M12 29L32 13L52 29V54Q52 57 49 57H15Q12 57 12 54Z', P.cream, fill('M12 29L32 13L52 29V36L32 21L12 36Z', dk(P.cream, .16))), s('M26 57V43Q26 37 32 37Q38 37 38 43V57Z', P.teal, fill(circ(35, 48, 1.6), P.coin)), s('M32 5L60 29L55 35L32 16L9 35L4 29Z', P.brick)]],
  street: ['Street', [s('M22 6H42L60 58H4Z', '#a59db6', t('M32 11V17M32 25V33M32 42V53', P.paper, 4)), s(rect(8, 12, 5, 26, 2), P.brown), s(circ(11, 15, 9.500), P.leaf), s(rect(51, 12, 5, 26, 2), P.brown), s(circ(53, 15, 9.500), P.pink)]],
  map: ['Town map', [s('M6 15L23 8L41 15L58 8V49L41 56L23 49L6 56Z', '#d5dfb4', fill('M23 8L41 15V56L23 49Z', lt('#d5dfb4', .5)) + t('M6 36Q18 26 28 34T58 28', P.blue, 5) + t('M23 8V49M41 15V56', dk('#d5dfb4', .3), 2), { sh: 0 }), s('M42 41C34 31 31 27 31 21A11 11 0 0 1 53 21C53 27 50 31 42 41Z', P.brick, fill(circ(42, 21, 4.4), P.paper))]],
  visit: ['Visit', [s('M13 57V19Q13 7 32 7Q51 7 51 19V57Z', P.cream), s('M19 57V22Q19 13 32 13Q45 13 45 22V57Z', P.teal, t(rect(25, 20, 14, 12, 3) + rect(25, 38, 14, 13, 2), dk(P.teal, .3), 2.2)), s(circ(40, 38, 2.6), P.coin, '', { sh: 0, w: 2 })]],
  place: ['Properties', [s(rect(7, 24, 26, 33, 2), P.pink, fill(rect(12, 30, 6, 7, 1) + rect(22, 30, 6, 7, 1) + rect(12, 42, 6, 7, 1) + rect(22, 42, 6, 7, 1), P.paper)), s(rect(29, 8, 28, 49, 2), P.blue, fill([14, 25, 36].map(y => rect(35, y, 6, 7, 1) + rect(45, y, 6, 7, 1)).join(''), '#fbe6a6') + fill(rect(39, 47, 8, 12, 1), P.dark))]],

  /* menu */
  profile: ['Profile', [s(rect(6, 13, 52, 40, 6), P.paper, fill('M6 13H58V22H6Z', P.teal) + t('M39 32H51M39 40H48', dk(P.cream, .4), 3)), s('M12 48C12 40 17 38 23 38C29 38 34 40 34 48Z', P.coin), s(circ(23, 31, 7), P.skin)]],
  people: ['Neighbours', [s('M32 53C32 41 38 38 46 38C54 38 60 41 60 53Z', P.blue), s(circ(46, 26, 10), '#d9a37f', fill('M34 26C34 10 58 10 58 26C50 25 46 22 44 19C42 23 38 26 34 26Z', '#4d4048')), s('M4 57C4 43 11 40 21 40C31 40 38 43 38 57Z', P.pink), s(circ(21, 27, 12), P.skin, fill('M7 28C5 9 37 9 35 28C28 26 23 23 21 19C18 24 13 27 7 28Z', '#a8734f'))]],
  daily: ['Daily challenge', [s(rect(8, 13, 48, 44, 6), P.paper, fill('M8 13H56V25H8Z', P.brick) + fill(star(32, 41.500, 12, .52), P.coin) + t(star(32, 41.500, 12, .52), INK, 2.4)), l('M20 8V17M44 8V17', INK, 5)]],
  build: ['Build', [s('M28 25L36 33L17 56Q12 60 8 56Q4 52 8 47Z', P.wood), s('M20 14C28 5 40 6 46 12L49 16L55 17L59 25L51 33L43 29L41 33L30 23C28 18 25 16 20 14Z', P.grey)]],
  bag: ['Shop', [l('M22 24V17C22 5 42 5 42 17V24', INK, 3.4), s('M11 22H53L57 53Q57 58 52 58H12Q7 58 7 53Z', P.rose, fill(heart(32, 40, 9), P.paper))]],
  work: ['Job', [l('M23 18V12Q23 8 27 8H37Q41 8 41 12V18', INK, 4), s(rect(6, 17, 52, 38, 6), P.wood, fill('M6 17H58V33Q32 43 6 33Z', dk(P.wood, .12)) + t('M6 33Q32 43 58 33', INK, 2.4)), s(rect(27, 33, 10, 10, 3), P.coin)]],
  mail: ['Message', [s(rect(6, 14, 52, 38, 5), P.paper, t('M7 17L32 37L57 17M7 50L25 33M57 50L39 33', dk(P.cream, .4), 2.4)), s(circ(50, 15, 8), P.brick, '', { sh: 0 })]],

  /* actions */
  eat: ['Eat', [s(circ(32, 38, 26, 17), P.paper, t(circ(32, 38, 18, 11), dk(P.cream, .22), 2)), s('M17 37C13 28 23 24 26 27C29 19 41 20 42 27C50 26 51 35 46 38C43 46 22 46 17 37Z', '#f0cf86', t('M23 35Q28 29 33 35T43 33', dk('#f0cf86', .3), 2.4)), s(circ(27, 27, 5), P.brick), s(circ(38, 27, 4.4), P.brick), s('M31 24Q32 14 41 14Q41 23 31 24Z', P.leaf)]],
  nap: ['Nap', [s(rect(5, 15, 7, 41, 3), P.brown), s(rect(52, 31, 7, 25, 3), P.brown), s(rect(9, 38, 46, 12, 3), P.paper), s(rect(12, 28, 17, 12, 5), P.paper), s('M27 32H50Q55 32 55 37V47H24Q23 34 27 32Z', P.lilac), l('M34 8H44L34 20H44M50 13H57L50 22H57', '#fff6e9', 3)]],
  shower: ['Shower', [l('M13 58V17Q13 7 23 7Q34 7 34 17', INK, 9), l('M13 58V17Q13 7 23 7Q34 7 34 17', P.grey, 4), s('M20 27Q20 16 34 16Q48 16 48 27Z', P.grey), l('M25 34L23 40M34 34V42M43 34L45 40M25 48L23 55M34 49V57M43 48L45 55', '#8fc4e6', 4.400)]],
  chat: ['Chat', [s('M16 11H48C55 11 59 16 59 24V32C59 40 55 45 48 45H32L18 57L19 45H16C9 45 5 40 5 32V24C5 16 9 11 16 11Z', P.paper, fill(circ(20, 28, 3.4) + circ(32, 28, 3.4) + circ(44, 28, 3.4), INK))]],
  gift: ['Gift', [s(rect(9, 28, 46, 30, 4), P.pink, fill('M27 28H37V58H27Z', P.paper)), s(rect(5, 19, 54, 13, 4), P.rose, fill('M27 19H37V32H27Z', P.paper)), s('M32 19C20 20 13 15 16 9C19 3 30 7 32 19Z', P.paper), s('M32 19C44 20 51 15 48 9C45 3 34 7 32 19Z', P.paper)]],
  phone: ['Phone', [s(rect(17, 4, 30, 56, 7), P.dark, fill(rect(21, 11, 22, 37, 2), P.sky) + fill(circ(32, 54, 2.4), P.paper) + fill(heart(32, 29, 8), P.brick))]],
  desk: ['Work at desk', [s(rect(12, 11, 40, 30, 4), P.dark, fill(rect(16, 15, 32, 22, 2), P.sky) + fill('M16 37L27 25L34 31L40 26L48 33V37Z', P.leaf) + fill(circ(41, 20, 3), P.coin)), s('M7 41H57L61 50Q61 54 57 54H7Q3 54 3 50Z', P.grey, t('M14 46H50', dk(P.grey, .3), 2.4))]],
  coffee: ['Coffee', [l('M22 5Q18 9 22 13T22 19M32 4Q28 8 32 12T32 18', '#e9d6cf', 3), l('M44 31H50Q57 32 56 39Q55 46 43 46', INK, 9), l('M44 31H50Q57 32 56 39Q55 46 43 46', P.paper, 3.6), s('M8 24H46V42Q46 55 33 55H21Q8 55 8 42Z', P.paper, fill('M8 24H46V31H8Z', '#a9745a') + t('M8 41H46', P.teal, 5))]],
  walk: ['Stroll', [s('M9 22C10 14 24 13 26 24L28 32C40 33 55 36 57 45V50H8V38C10 33 8 28 9 22Z', P.brick, t('M30 34L27 40M37 35L34 41M44 37L41 43', P.paper, 3) + fill('M44 50C44 41 52 38 58 42V50Z', P.paper)), s('M6 48H59V53Q59 57 55 57H10Q6 57 6 53Z', P.paper)]],
  bench: ['Sit down', [l('M14 40V57M50 40V57', INK, 5), s(rect(6, 13, 52, 9, 3), P.wood), s(rect(6, 25, 52, 9, 3), P.wood), s(rect(3, 38, 58, 9, 3), lt(P.wood, .25))]],

  /* food and fun */
  apple: ['Apple', [l('M33 18Q32 10 38 6', P.brown, 4), s('M32 20C40 13 56 15 56 33C56 47 46 59 38 58C34 57 30 57 26 58C18 59 8 47 8 33C8 15 24 13 32 20Z', P.brick, t('M46 24Q50 28 49 35', '#ffe1da', 3.400)), s('M36 13Q42 5 51 9Q46 18 36 13Z', P.leaf, '', { sh: 2 })]],
  sandwich: ['Sandwich', [s('M6 44H58V50Q58 55 53 55H11Q6 55 6 50Z', '#e8bf86'), s('M4 41Q9 36 14 41T24 41T34 41T44 41T54 41L60 44V46H4Z', P.leaf, '', { sh: 0, w: 2.600 }), s(rect(6, 32, 52, 8, 3), P.brick, '', { sh: 2, w: 2.600 }), s('M6 32C6 6 58 6 58 32Z', '#e8bf86', t('M22 20L25 18M33 16H36M43 22L46 21', P.paper, 3))]],
  juice: ['Orange juice', [l('M34 22L43 5H51', INK, 7), l('M34 22L43 5H51', P.pink, 3), s('M14 18H48L44 57Q44 59 41 59H21Q18 59 18 57Z', P.paper, fill('M10 28H52L48 62H14Z', '#f0b25f') + t('M41 33L39 50', '#fbe3b8', 3.400)), s(circ(17, 19, 9), '#f0b25f', t('M17 12V26M10 19H24', '#fbe3b8', 2), { sh: 2 })]],
  cake: ['Slice of cake', [s('M7 34L46 20Q57 25 57 34V54H7Z', P.paper, fill('M7 40H57V46H7Z', P.pink) + fill('M7 34L46 20Q57 25 57 34Z', P.pink)), s(circ(40, 16, 7), P.brick, '', { sh: 3 })]],
  tv: ['Television', [l('M24 7L32 16L41 6', INK, 3.4), s(rect(6, 15, 52, 38, 7), P.wood, fill(rect(12, 21, 33, 26, 5), P.sky) + fill('M12 47V40L22 32L30 39L36 34L45 41V47Z', P.leaf)), s(circ(51.500, 28, 2.4), P.coin, '', { sh: 0, w: 2 }), s(circ(51.500, 38, 2.4), P.coin, '', { sh: 0, w: 2 }), l('M18 54V59M46 54V59', INK, 5)]],
  film: ['Film ticket', [s('M6 18H58V27A6 6 0 0 0 58 39V48H6V39A6 6 0 0 0 6 27Z', P.coin, fill(star(28, 33, 10, .52), P.brick) + t('M44 21V25M44 31V35M44 41V45', INK, 2.6))]],

  /* hobbies */
  music: ['Guitar', [l('M37 27L53 11', INK, 9), l('M37 27L53 11', P.brown, 4), s('M48 7L57 16L60 11L53 4Z', P.brown), s('M22 27C27 22 33 25 34 29C39 30 43 36 38 41C34 45 34 47 31 52C26 60 13 59 8 53C3 47 5 36 12 33C17 31 18 31 22 27Z', '#e0a56c', fill(circ(26, 38, 5.500), INK) + t('M13 45L20 52', INK, 3.400))]],
  cooking: ['Cooking', [l('M46 38H60', INK, 8), s(circ(28, 38, 22, 17), P.dark, fill(circ(28, 38, 16, 11.5), '#4a424a')), s('M17 39C14 32 22 28 27 31C34 26 43 32 39 39C39 46 20 47 17 39Z', P.paper, fill(circ(29, 37, 5), '#f0c65f'), { sh: 2 })]],
  garden: ['Gardening', [l('M32 40V24', P.leaf, 4), s('M32 28C17 29 11 20 12 10C25 9 33 16 32 28Z', P.leaf), s('M32 24C32 11 41 6 53 8C54 19 45 26 32 24Z', P.sage), s('M15 42H49L45 57Q44 59 42 59H22Q20 59 19 57Z', P.brick), s(rect(12, 36, 40, 9, 3), '#d98a76')]],
  painting: ['Painting', [s('M31 9C48 7 60 18 58 31C57 40 48 40 43 39C37 38 34 42 37 47C39 53 34 57 27 56C13 54 5 43 6 31C7 18 18 10 31 9Z', P.cream, fill(circ(19, 24, 5), P.brick) + fill(circ(33, 18, 5), P.coin) + fill(circ(47, 25, 5), P.teal) + fill(circ(15, 38, 5), P.blue))]],
  reading: ['Reading', [s('M32 17C25 10 14 9 5 12V50C14 47 25 48 32 55C39 48 50 47 59 50V12C50 9 39 10 32 17Z', P.paper, t('M32 17V54', INK, 2.4) + t('M12 21Q19 20 26 24M12 30Q19 29 26 33M52 21Q45 20 38 24M52 30Q45 29 38 33', dk(P.cream, .35), 2.4)), s('M42 11L51 11V30L46.500 26L42 30Z', P.brick, '', { sh: 0 })]],

  /* friendship and rewards */
  heart: ['Friendship', [s(heart(32, 33, 25), P.brick, t('M44 17Q51 20 51 28', '#ffe1da', 3.600))]],
  chest: ['Reward', [s('M8 30C8 14 15 10 24 10H40C49 10 56 14 56 30Z', P.wood), s(rect(6, 28, 52, 28, 4), P.wood, t('M17 28V56M47 28V56', dk(P.wood, .3), 5)), s(rect(26, 24, 12, 15, 3), P.coin, fill(circ(32, 32, 2.4), INK))]],
  record: ['Record player', [s(rect(5, 12, 54, 42, 6), P.wood), s(circ(27, 33, 17), P.dark, t(circ(27, 33, 11.500), '#857a82', 1.800) + fill(circ(27, 33, 5.500), P.brick)), l('M51 19V32L43 42', P.paper, 3.4), s(circ(51, 19, 4), P.coin, '', { sh: 0, w: 2.4 })]],
  lamp: ['Paper lamp', [l('M32 3V12', INK, 3), s(circ(32, 32, 24, 21), '#f8e3b0', t('M10 25Q32 31 54 25M9 34Q32 40 55 34M13 43Q32 49 51 43', dk('#f8e3b0', .2), 2)), s(rect(24, 9, 16, 6, 2), P.brown), l('M32 54V60', P.brick, 4)]],
  parcel: ['Parcel', [s(rect(7, 15, 50, 41, 4), '#d9b08c', fill('M26 15H38V56H26Z', '#efdcc0') + t('M44 46H51', dk('#d9b08c', .4), 2.6))]],
};

/* what each icon is for, used by the component page and the README */
const GROUPS = { 'Money and level': ['coin', 'coins', 'gem', 'level', 'trophy', 'streak'], Needs: ['energy', 'hunger', 'hygiene', 'fun', 'social', 'comfort'], Mood: ['inspired', 'happy', 'fine', 'low', 'miserable'], Places: ['home', 'street', 'map', 'visit', 'place'], Menu: ['profile', 'people', 'daily', 'build', 'bag', 'work', 'mail'], Actions: ['eat', 'nap', 'shower', 'desk', 'phone', 'chat', 'gift', 'coffee', 'walk', 'bench'], 'Food and fun': ['apple', 'sandwich', 'juice', 'cake', 'tv', 'film'], Hobbies: ['music', 'cooking', 'garden', 'painting', 'reading'], Rewards: ['heart', 'chest', 'record', 'lamp', 'parcel'] };

let seq = 0;
function part(p) {
  if (p.open) return t(p.d, p.c, p.w);
  const id = 'i' + (++seq), k = p.sh ?? 5;
  return `<clipPath id="${id}"><path d="${p.d}"/></clipPath><path d="${p.d}" fill="${k ? dk(p.f, .2) : p.f}"/><g clip-path="url(#${id})">${k ? `<path d="${p.d}" fill="${p.f}" transform="translate(${k} ${-k * .5})"/>` : ''}${p.inner}</g>` + t(p.d, INK, p.w || 3);
}
function svg(id, o = {}) {
  const [name, parts] = ART[id], edge = o.edge === false ? '' : `<g fill="${CREAM}" stroke="${CREAM}" stroke-linecap="round" stroke-linejoin="round">${parts.filter(p => !(p.open && p.c !== INK && p.w < 4)).map(p => `<path d="${p.d}" ${p.open ? 'fill="none" ' : ''}stroke-width="${(p.open ? p.w : 3) + 6}"/>`).join('')}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 72 72" class="ico"${o.title ? ` role="img" aria-label="${name}"` : ' aria-hidden="true"'}${o.size ? ` width="${o.size}" height="${o.size}"` : ''}>${edge}${parts.map(part).join('')}</svg>`;
}

const GLYPH = {
  close: 'M6 6L18 18M18 6L6 18', next: 'M9 5L16 12L9 19', back: 'M15 5L8 12L15 19', plus: 'M12 5V19M5 12H19', send: 'M4 12L20 4L14 20L11 13Z', check: 'M5 13L10 18L19 7', lock: 'M7 11V8a5 5 0 0 1 10 0V11M6 11H18V20H6Z', pause: 'M8 6V18M16 6V18', play: 'M8 5L18 12L8 19Z', fast: 'M5 6L12 12L5 18ZM13 6L20 12L13 18Z', clock: 'M12 7V12L15.500 14M12 3a9 9 0 1 0 .01 0', arrow: 'M4 12H19M13 6L19 12L13 18', search: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L20 20'
};
const glyph = (id, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="gly"${size ? ` width="${size}" height="${size}"` : ''} fill="${/play|fast/.test(id) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GLYPH[id]}"/></svg>`;

const api = { ART, GROUPS, GLYPH, PAL, svg, glyph, name: id => ART[id][0] };
if (typeof module !== 'undefined') module.exports = api; else root.Icons = api;
})(typeof window !== 'undefined' ? window : globalThis);
