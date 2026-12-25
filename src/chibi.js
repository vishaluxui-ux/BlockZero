/* BlockZero character kit. Pure functions: a config object in, layered SVG text out.
   Canvas is 200 x 280 units, feet on (100, 256). No DOM needed, so it runs in the page or in Node.
   dir: 'SE' 'SW' (front) 'NE' 'NW' (back). West directions are mirrored. */
(function (root) {
const INK = '#4b3832';

const SKIN = ['#fde3d0', '#f8d2b6', '#efbd98', '#dda27a', '#c28560', '#a16a4a', '#7f5038', '#5f3b2c'];
const HAIRC = ['#40343a', '#6b4a3e', '#96694a', '#c08a55', '#e3bd7c', '#b8604a', '#d98f8f', '#8d86ab', '#7d9c98', '#cfc6be'];
const CLOTH = ['#f6ead6', '#eec27e', '#e5a08a', '#d98d94', '#c26f62', '#a9b98a', '#7f9b7c', '#8dbdb8', '#7fa3bf', '#6d7796', '#b3a0c0', '#8a6a58', '#5c5358'];

const OPT = {
  expr: [['smile', 'Smile'], ['calm', 'Calm'], ['joy', 'Joyful'], ['shy', 'Shy'], ['sleepy', 'Sleepy'], ['wink', 'Wink']],
  detail: [['none', 'None'], ['freckles', 'Freckles'], ['mole', 'Beauty mark'], ['moustache', 'Moustache'], ['beard', 'Beard']],
  hair: [['tousled', 'Tousled'], ['side', 'Side part'], ['curly', 'Curly cloud'], ['bob', 'Bob'], ['long', 'Long waves'], ['pony', 'Ponytail'], ['buns', 'Twin buns'], ['braids', 'Braids'], ['bald', 'Shaved']],
  top: [['tee', 'Tee'], ['stripes', 'Striped knit'], ['hoodie', 'Hoodie'], ['cardigan', 'Cardigan'], ['shirt', 'Collar shirt'], ['dress', 'Dress']],
  bottom: [['trousers', 'Trousers'], ['shorts', 'Shorts'], ['skirt', 'Pleated skirt'], ['wide', 'Wide leg'], ['overalls', 'Overalls']],
  shoes: [['sneakers', 'Sneakers'], ['boots', 'Boots'], ['loafers', 'Loafers']],
  hat: [['none', 'None'], ['cap', 'Cap'], ['beanie', 'Bobble hat'], ['straw', 'Straw hat'], ['beret', 'Beret'], ['phones', 'Headphones'], ['bow', 'Hair bow'], ['scarf', 'Headscarf']],
  glasses: [['none', 'None'], ['round', 'Round'], ['square', 'Square'], ['shades', 'Sunglasses']],
  bag: [['none', 'None'], ['cross', 'Shoulder bag'], ['backpack', 'Backpack']],
  career: [['none', 'Between jobs'], ['barista', 'Barista'], ['baker', 'Baker'], ['florist', 'Florist'], ['illustrator', 'Illustrator'], ['developer', 'Developer'], ['librarian', 'Librarian']]
};

const DEFAULT = {
  name: 'Mika', age: 24, career: 'barista', carry: true, traits: ['Cheerful', 'Foodie'],
  skin: SKIN[1], expr: 'smile', detail: 'none',
  hair: 'bob', hairC: HAIRC[2], top: 'cardigan', topC: CLOTH[1], bottom: 'skirt', bottomC: CLOTH[11],
  shoes: 'loafers', shoesC: CLOTH[12], hat: 'none', hatC: CLOTH[3], glasses: 'none', bag: 'none', bagC: CLOTH[4]
};

/* ---------- colour ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .2) => mix(c, '#5d3558', t);
const lt = (c, t = .32) => mix(c, '#fff7e4', t);

let seq = 0;
/* A closed form: flat fill, a shade plane and details clipped to it, then the ink line on top. */
function form(d, fill, o = {}) {
  const id = 'z' + (++seq);
  const inner = (o.shade ? `<path d="${o.shade}" fill="${o.shadeC || dk(fill)}"/>` : '') + (o.light ? `<path d="${o.light}" fill="${lt(fill)}"/>` : '') + (o.in || '');
  return (inner ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : '') +
    `<path d="${d}" fill="${fill}"/>` + (inner ? `<g clip-path="url(#${id})">${inner}</g>` : '') +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.w || 3}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const line = (d, c = INK, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const dot = (x, y, r, f, ry) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry || r}" fill="${f}"/>`;
const n = v => Math.round(v * 10) / 10;

/* Tapered tube from a to b, rounded or flat at the end. */
function tube(a, b, w1, w2, round) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const p = (q, w, s = 0) => `${n(q[0] + nx * w + ux * s)} ${n(q[1] + ny * w + uy * s)}`;
  const e = round ? w2 * 1.25 : 2.5;
  return `M${p(a, w1)}L${p(b, w2)}C${p(b, w2, e)} ${p(b, -w2, e)} ${p(b, -w2)}L${p(a, -w1)}C${p(a, -w1, -w1)} ${p(a, w1, -w1)} ${p(a, w1)}Z`;
}
/* Shade strip along the left edge of a tube. */
function tubeShade(a, b, w1, w2) {
  const o = w1 * 1.1; return tube([a[0] - o, a[1]], [b[0] - o, b[1] + 6], w1 * .75, w2 * .75);
}
const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function limb(a, b, w1, w2, c, round) { return form(tube(a, b, w1, w2, round), c, { shade: tubeShade(a, b, w1, w2) }); }

/* ---------- hair ---------- */
const FULL = 'C147 92 146 86 142 77C137 84 131 86 126 85C123 82 121 79 120 74C114 83 104 87 96 86C93 83 92 80 92 75C88 84 82 90 75 91C74 97 72 103 67 106C61 108 56 105 53 99';
const HAIR = {
  tousled: {
    ear: 1,
    front: 'M53 99C45 86 44 72 48 62C44 60 42 56 43 53C48 54 52 52 55 47C60 36 70 30 78 29C78 24 82 20 87 20C88 24 92 26 98 25C112 23 124 25 132 32C137 30 142 31 145 34C143 37 144 40 147 44C155 58 156 82 149 99' + FULL + 'Z',
    lines: ['M98 34C90 42 86 52 87 64', 'M118 34C124 44 126 54 124 64', 'M66 52C62 62 61 72 63 82'],
    back: 'M52 94C44 76 44 66 48 60C44 58 42 54 43 51C50 52 54 48 57 43C66 30 78 27 82 26C84 21 89 19 93 20C94 24 98 25 104 25C120 24 132 29 138 35C143 33 148 35 150 38C148 42 150 46 152 52C158 68 156 84 150 96C148 108 142 113 136 114C133 121 126 122 122 117C117 124 108 124 105 118C99 124 90 123 87 117C80 121 73 118 71 112C60 110 54 104 52 94Z'
  },
  side: {
    ear: 1,
    front: 'M53 97C46 74 50 48 68 36C84 24 112 22 130 32C150 43 156 70 149 96C148 88 146 80 140 72C135 66 131 61 128 54C120 72 98 82 77 82C76 90 73 99 67 104C61 107 56 103 53 97Z',
    lines: ['M128 54C122 44 110 38 98 38', 'M118 64C108 72 92 76 78 76', 'M66 52C61 62 60 74 62 86'],
    back: 'M52 92C44 52 68 25 102 25C138 25 157 52 150 92C148 106 140 113 130 115C112 120 90 120 72 115C60 111 54 104 52 92Z'
  },
  curly: {
    ear: 0, puff: 1,
    lines: ['M76 48C70 48 67 54 71 58', 'M98 38C92 36 87 41 90 47', 'M124 46C130 44 135 49 132 55', 'M60 74C55 76 55 83 60 85', 'M108 56C103 54 98 58 100 63'],
  },
  bob: {
    front: 'M58 124C43 114 41 76 51 54C62 31 88 24 106 25C138 27 157 52 155 87C155 103 153 113 147 121C141 117 140 100 142 78C137 84 131 86 126 85C123 82 121 79 120 74C114 83 104 87 96 86C93 83 92 80 92 75C89 83 85 88 80 91C80 104 83 115 79 126C72 129 64 128 58 124Z',
    lines: ['M100 34C92 42 88 52 89 62', 'M120 34C127 44 128 54 126 64', 'M60 62C54 80 55 100 62 114', 'M72 84C69 96 70 108 72 117'],
    back: 'M54 120C42 100 42 72 50 54C62 30 86 24 104 24C138 25 158 52 156 86C156 102 154 114 148 122C122 134 80 134 54 120Z', deep: 1
  },
  long: {
    front: 'M54 146C40 122 41 76 51 54C62 31 88 24 106 25C138 27 157 52 155 87C155 108 156 122 150 134C142 124 142 96 140 74C132 72 121 66 116 55C108 70 94 80 80 84C79 100 84 122 76 144C70 152 60 152 54 146Z',
    behind: 'M54 60C38 92 34 134 39 172C45 181 54 179 59 172C66 184 78 184 84 176H120C128 184 138 182 142 173C149 178 155 174 157 167C162 132 162 92 148 60Z',
    lines: ['M116 55C113 46 106 40 98 38', 'M60 62C52 84 52 112 60 136', 'M100 66C88 76 76 80 72 82C68 100 70 116 70 132'],
    back: 'M55 156C46 132 40 78 50 54C62 31 88 24 104 24C138 25 159 52 156 88C156 114 154 138 147 158C141 167 134 165 130 159C125 171 114 171 108 163C102 173 91 172 86 163C80 170 72 169 69 160C64 165 58 163 55 156Z', deep: 1
  },
  pony: {
    ear: 1,
    front: 'M53 99C46 74 50 48 68 36C84 24 112 22 130 32C150 43 156 70 149 99' + FULL + 'Z',
    behind: 'M64 50C44 36 26 50 27 76C28 98 18 108 24 124C38 126 52 114 54 96C56 82 56 70 66 62Z', behindTie: [60, 52],
    lines: ['M64 58C76 48 92 42 104 42', 'M62 70C74 58 90 52 106 54', 'M124 38C130 48 130 58 127 66'],
    back: 'M52 92C44 52 68 25 102 25C138 25 157 52 150 92C148 106 140 113 130 115C112 120 90 120 72 115C60 111 54 104 52 92Z',
    over: 'M92 54C74 62 70 92 76 116C80 134 88 146 100 152C114 142 126 122 124 96C123 76 118 60 108 54Z', tie: [100, 53]
  },
  buns: {
    ear: 1, buns: 1,
    front: 'M53 99C46 74 50 48 68 36C84 24 112 22 130 32C150 43 156 70 149 99C147 92 144 82 138 73C130 71 120 66 115 55C108 70 94 79 78 83C76 92 73 101 67 105C61 108 56 105 53 99Z',
    lines: ['M115 55C113 44 108 36 101 30', 'M66 54C61 64 60 76 62 88', 'M128 42C134 50 136 58 136 66'],
    back: 'M52 92C44 52 68 25 102 25C138 25 157 52 150 92C148 106 140 113 130 115C112 120 90 120 72 115C60 111 54 104 52 92Z', part: 1
  },
  braids: {
    ear: 1, braids: 1,
    front: 'M53 99C46 74 50 48 68 36C84 24 112 22 130 32C150 43 156 70 149 99' + FULL + 'Z',
    lines: ['M98 32C92 42 88 52 89 62', 'M118 32C125 42 127 52 125 62', 'M66 54C61 64 60 74 62 84'],
    back: 'M52 92C44 52 68 25 102 25C138 25 157 52 150 92C148 106 140 113 130 115C112 120 90 120 72 115C60 111 54 104 52 92Z', part: 1
  },
  bald: { ear: 1 }
};
/* scalloped outline for curls and leaves */
function cloud(cx, cy, rx, ry, k, bump, a0 = 0) {
  let s = ''; for (let i = 0; i <= k; i++) { const a = a0 + i / k * Math.PI * 2, x = n(cx + Math.cos(a) * rx), y = n(cy + Math.sin(a) * ry); s += i ? `A${bump} ${bump} 0 0 1 ${x} ${y}` : `M${x} ${y}`; } return s + 'Z';
}
const PUFF_F = cloud(101, 64, 52, 40, 13, 14.5, .2);
const hairForm = (d, c, x = {}) => form(d, c, {
  shade: 'M30 10H66C58 44 60 80 70 112C76 140 76 170 72 200H0V10Z',
  in: line('M116 35C130 38 141 49 145 63', lt(c, .26), 7) + dot(147, 74, 3.2, lt(c, .26)) + (x.in || ''), ...x.o
});
const strands = (a, c) => (a || []).map(d => line(d, dk(c, .5), 1.8)).join('');
function braid(x, y, c, dx) {
  let s = ''; for (let i = 0; i < 4; i++) { const r = 9.5 - i * 1.1; s = form(`M${n(x + dx * i - r)} ${y + i * 13}a${r} 8.5 0 1 1 ${2 * r} 0a${r} 8.5 0 1 1 ${-2 * r} 0Z`, c, { shade: `M${n(x + dx * i - 14)} ${y + i * 13 - 12}h10v26h-10Z` }) + s; }
  return form(`M${n(x + dx * 4 - 4)} ${y + 46}h8l3 13c-4 4-10 4-14 0Z`, c) + s + form(`M${n(x + dx * 4 - 6)} ${y + 43}h12v6h-12Z`, '#d98d94', { w: 2.4 });
}
const bun = (x, y, c) => form(`M${x - 17} ${y}a17 16 0 1 1 34 0a17 16 0 1 1-34 0Z`, c, { shade: `M${x - 20} ${y - 20}h14c-6 14-2 28 8 38h-22Z` }) + line(`M${x - 7} ${y + 2}c0-10 14-10 14-1c0 7-9 7-9 1`, dk(c, .5), 1.8);
const tieAt = ([x, y]) => form(`M${x - 9} ${y - 3}c5-6 13-6 18 0c2 5 0 9-4 10c-4 1-8 1-12-1c-3-2-4-6-2-9Z`, '#d98d94', { w: 2.4 });

/* ---------- main ---------- */
function render(cfg, o = {}) {
  const c = { ...DEFAULT, ...cfg }, dir = o.dir || 'SE', back = dir[0] === 'N', only = o.only;
  const H = HAIR[c.hair] || HAIR.bob, hatted = ['cap', 'beanie', 'straw', 'beret'].includes(c.hat), scarf = c.hat === 'scarf';
  const old = c.age >= 60, parts = [];
  const add = (name, svg) => { if (svg && (!only || only.includes(name))) parts.push([name, svg]); };

  /* pose */
  const walk = o.walk != null, ph = (o.walk || 0) * Math.PI * 2, sw = walk ? Math.sin(ph) : 0;
  const bob = walk ? -Math.abs(Math.cos(ph)) * 3 : (o.breath || 0) * 1.4;
  const vy = back ? -.5 : .5, step = 13;
  const lift = s => walk ? Math.max(0, Math.cos(ph) * s) * 6 : 0;
  // index 0 is viewer-left, 1 is viewer-right
  const hip = [[90, 184], [111, 184]];
  const base = back ? [[88, 243], [112, 247]] : [[88, 247], [112, 243]];
  const ank = base.map((p, i) => { const s = i ? -1 : 1; return [p[0] + sw * s * step, p[1] + sw * s * step * vy - lift(s)]; });
  const carry = c.carry && c.career !== 'none';
  const sho = [[83, 134], [118, 134]];
  const hand = [[71, 178], [132, 177]].map((p, i) => { const s = i ? 1 : -1; return [p[0] + sw * s * 11, p[1] + sw * s * 11 * vy - Math.abs(sw) * 2]; });
  if (carry) hand[1] = [133, 164];

  const sk = c.skin, tc = c.topC, bc = c.bottomC, dress = c.top === 'dress';

  /* ---- legs ---- */
  const leg = i => {
    const a = hip[i], b = ank[i]; let s = limb(a, b, 8, 7, sk);
    const boots = c.shoes === 'boots';
    if (c.shoes === 'loafers') s += form(tube(at(a, b, .68), b, 7.8, 7.6), '#f6ead6', { shade: tubeShade(at(a, b, .68), b, 7.8, 7.6), w: 2.6 });
    if (boots) s += form(tube(at(a, b, .62), b, 9.5, 9), c.shoesC, { shade: tubeShade(at(a, b, .62), b, 9.5, 9) }) + shoe(b, 1);
    else s += shoe(b);
    if (!dress) {
      if (c.bottom === 'trousers' || c.bottom === 'overalls') { const e = at(a, b, .95); s += limb(a, e, 11.5, 10.5, bc) + (c.bottom === 'overalls' ? form(tube(at(a, b, .84), e, 11.4, 11.2), lt(bc, .35), { w: 2.6 }) : line(`M${n(e[0] + 3)} ${n(e[1] - 34)}l1 14`, dk(bc, .4), 1.6)); }
      if (c.bottom === 'wide') s += limb(a, at(a, b, .96), 11.5, 14.5, bc);
      if (c.bottom === 'shorts') s += limb(a, at(a, b, .45), 12, 13, bc);
    }
    return s;
  };
  function shoe([x, y], boot) {
    x = n(x); y = n(y); const k = c.shoesC;
    const d = back ? `M${x - 10} ${y - 6}C${x - 13} ${y + 7} ${x - 9} ${y + 12} ${x} ${y + 12}C${x + 11} ${y + 11} ${x + 17} ${y + 5} ${x + 16} ${y - 3}L${x + 9} ${y - 8}Z`
      : `M${x - 10} ${y - 6}C${x - 13} ${y + 5} ${x - 11} ${y + 10} ${x - 4} ${y + 11}L${x + 10} ${y + 14}C${x + 21} ${y + 14} ${x + 21} ${y + 3} ${x + 12} ${y - 1}L${x + 9} ${y - 7}Z`;
    const sole = back ? `M${x - 14} ${y + 6}C${x} ${y + 9} ${x + 10} ${y + 5} ${x + 20} ${y - 3}V${y + 20}H${x - 14}Z` : `M${x - 14} ${y + 5}C${x} ${y + 9} ${x + 10} ${y + 10} ${x + 22} ${y + 8}V${y + 20}H${x - 14}Z`;
    const sneak = c.shoes === 'sneakers';
    return form(d, k, { in: `<path d="${sole}" fill="${sneak ? '#fbf3e4' : dk(k, .35)}"/>` + line(sole.split('V')[0], INK, 1.6) + (!back && !boot ? line(sneak ? `M${x + 1} ${y - 3}l7 3M${x + 4} ${y - 7}l6 3` : `M${x - 2} ${y - 1}q7 6 14 0`, sneak ? '#fbf3e4' : dk(k, .5), 2.2) : '') });
  }

  /* ---- arms ---- */
  const arm = i => {
    const a = sho[i], b = hand[i], long = c.top !== 'tee' && c.top !== 'dress';
    const e = at(a, b, long ? .84 : .42), cuff = at(a, b, .74);
    let s = limb(a, b, 6.5, 6, sk) + form(`M${n(b[0] - 7.5)} ${n(b[1] + 2)}a7.5 7.5 0 1 1 15 0a7.5 7.5 0 1 1-15 0Z`, sk, { shade: `M${n(b[0] - 12)} ${n(b[1] - 8)}h8v24h-8Z` });
    s += form(tube(a, e, 9, long ? 9 : 10), tc, {
      shade: tubeShade(a, e, 9, 9),
      in: c.top === 'stripes' ? [.2, .42, .64].map(t => { const p = at(a, b, t); return line(`M${n(p[0] - 14)} ${n(p[1] - 3)}q14 6 28 0`, '#fbf3e4', 4); }).join('') : ''
    });
    if (c.top === 'stripes' || c.top === 'hoodie') s += form(tube(cuff, e, 8.8, 8.4), dk(tc, .12), { w: 2.4 });
    if (c.top === 'dress') s += line(`M${n(e[0] - 8)} ${n(e[1] - 1)}q8 4 16 1`, '#fbf3e4', 2.2);
    return s;
  };

  const fist = () => { const [x, y] = hand[1]; return form(`M${x - 6} ${y + 1}a7 6.5 0 1 1 14 0a7 6.5 0 1 1-14 0Z`, sk, { shade: `M${x - 12} ${y - 8}h8v24h-8Z` }); };

  /* ---- torso ---- */
  const T = 'M84 121C78 130 76 152 75 186C88 193 112 193 126 186C126 152 124 130 117 121Z';
  const TS = 'M60 110H88C84 140 84 170 90 200H60Z';
  let torso = '';
  const hem = `<path d="M70 178C88 186 112 186 130 178V200H70Z" fill="${dk(tc, .12)}"/>` + line('M70 178C88 186 112 186 130 178', INK, 1.8);
  if (dress) {
    const D = 'M84 121C79 130 78 146 78 160C74 178 69 196 66 211C84 222 116 222 135 210C131 194 126 176 123 160C124 146 122 130 117 121Z';
    torso = form(D, tc, { shade: 'M50 110H88C82 150 86 180 84 230H50Z', in: line('M76 160C90 166 110 166 126 160', INK, 1.8) + line('M96 172L92 212M112 172L117 210', dk(tc, .4), 1.8) + line('M64 206C84 216 116 216 138 205', '#fbf3e4', 3) + (back ? line('M100 124V160', dk(tc, .4), 1.8) : [[88, 186], [104, 194], [120, 184], [78, 200], [100, 178], [126, 200]].map(p => dot(p[0], p[1], 1.8, '#fbf3e4')).join('')) });
    if (!back) torso += form('M92 122C96 134 104 137 110 134C118 132 121 128 121 122Z', '#fbf3e4', { w: 2.2 });
  } else {
    let d = '';
    if (c.top === 'tee') d = back ? '' : form('M103 146c4-5 11-1 9 4c-1 4-6 6-9 9c-3-3-8-5-9-9c-1-5 5-9 9-4Z', '#fbf3e4', { w: 1.6 });
    if (c.top === 'stripes') d = [138, 152, 166].map(y => line(`M66 ${y}C88 ${y + 7} 112 ${y + 7} 134 ${y}`, '#fbf3e4', 5)).join('') + hem;
    if (c.top === 'hoodie') d = hem + (back ? '' : line('M88 178L93 161C102 164 112 164 119 161L123 177', INK, 1.8) + line('M102 128V146M114 128V143', '#fbf3e4', 2.6));
    if (c.top === 'cardigan') d = back ? hem : `<path d="M98 116C101 140 101 166 99 200H119C120 166 121 140 118 116Z" fill="#fbf3e4"/><path d="M98 116C101 140 101 166 99 200H105C107 170 106 140 104 116Z" fill="#e8d8c8"/>` + line('M98 116C101 140 101 166 99 196M118 116C121 140 120 166 119 196', INK, 2) + [148, 162, 176].map(y => dot(94, y, 2.1, INK)).join('');
    if (c.top === 'shirt') d = back ? line('M80 134C94 139 108 139 122 134', dk(tc, .4), 1.8) : line('M109 130C111 150 111 170 110 194', INK, 1.8) + [146, 160, 174].map(y => dot(113.5, y, 1.7, INK)).join('') + line('M88 150h10v9q-5 4-10 0Z', dk(tc, .45), 1.7);
    torso = form(T, tc, { shade: TS, in: d });
    if (c.top === 'shirt' && !back) torso += form('M90 121L98 137L109 128L118 136L122 121Z', lt(tc, .5), { w: 2.4 });
  }
  const skirt = 'M77 178C74 192 70 204 67 214C86 224 114 224 134 213C131 202 127 190 124 178Z';
  const strap = lt(bc, .1);
  const bib = back
    ? form('M80 162C92 167 110 167 122 162L126 188C112 194 88 194 75 188Z', bc, { shade: TS, w: 2.6 }) + line('M88 163L111 122M113 163L90 122', INK, 8) + line('M88 163L111 122M113 163L90 122', strap, 4.4)
    : line('M93 150L89 122M118 150L117 122', INK, 8.4) + line('M93 150L89 122M118 150L117 122', strap, 4.8) + form('M89 146C98 149 112 149 122 146L123 164L126 188C112 194 88 194 75 188L82 168Z', bc, { shade: 'M60 140H92C88 160 88 180 92 200H60Z', in: line('M97 160C102 162 110 162 115 160L114 173Q106 178 98 173Z', dk(bc, .45), 1.7) }) + dot(93, 151, 2.6, '#eec27e') + dot(118, 151, 2.6, '#eec27e');
  const apron = carry && (c.career === 'barista' || c.career === 'baker' || c.career === 'florist');
  const apC = { barista: '#7f9b7c', baker: '#f6ead6', florist: '#d98d94' }[c.career];

  /* ---- held item ---- */
  const item = () => {
    const [x, y] = hand[1], g = (s) => `<g transform="translate(${n(x)} ${n(y)})">${s}</g>`;
    switch (c.career) {
      case 'barista': return g(form('M-7 -18L-5 4C-2 7 6 7 9 4L12 -18Z', '#fbf3e4', { shade: 'M-10 -20H-2V10H-10Z', in: '<path d="M-10 -11H16V-2H-10Z" fill="#c08a55"/>' }) + form('M-9 -23C-3 -26 8 -26 14 -23L13 -17C6 -14 -2 -14 -8 -17Z', '#8a6a58', { w: 2.4 }));
      case 'baker': return g(form('M-6 -6C-10 -26 -6 -42 0 -43C6 -42 7 -24 3 -6Z', '#e0a868', { in: line('M-8 -30l12 -5M-8 -20l13 -5M-7 -11l12 -4', '#fbe2b4', 3) }) + form('M4 -6C6 -24 12 -36 18 -36C23 -33 20 -18 14 -4Z', '#d2955a', { in: line('M6 -22l14 -4M4 -13l14 -4', '#fbe2b4', 3) }) + form('M-13 -10C-4 -7 10 -7 20 -10L16 12C8 15 -2 15 -9 12Z', '#cfa777', { shade: 'M-16 -14H-5V18H-16Z', in: line('M-14 -1C-4 2 10 2 22 -1M-1 -12V18M9 -12V18', '#96694a', 1.7) }));
      case 'florist': return g(line('M0 0L-6 -20M2 0L4 -26M4 0L14 -18', '#7f9b7c', 4) + [[-9, -22, '#e5a08a'], [16, -20, '#eec27e'], [4, -31, '#d98d94']].map(f => form(cloud(f[0], f[1], 7, 7, 6, 4.2), f[2], { w: 2.2 }) + dot(f[0], f[1], 2.6, '#fbf3e4')).join('') + form('M-10 -14C-2 -8 8 -8 17 -12L7 14H-1Z', '#fbf3e4', { shade: 'M-14 -16H-1L3 18H-14Z' }) + line('M-3 4q6 3 12 0', '#c26f62', 3));
      case 'illustrator': return g(line('M12 -8L20 -34', INK, 6) + line('M12 -8L20 -34', '#eec27e', 2.6) + form('M17 -32L20 -44L24 -31Z', '#c26f62', { w: 2.2 }) + form('M-13 -14L11 -20L17 8L-7 14Z', '#8dbdb8', { in: `<path d="M-9 -11L8 -15L12 5L-4 10Z" fill="#fbf3e4"/>` + line('M-4 1l5 -7l4 4l4 -5', '#c26f62', 2) }));
      case 'developer': return g(form('M-14 -16L14 -23C17 -23 18 -21 19 -19L23 0C23 3 22 4 19 5L-8 12C-11 12 -12 11 -13 8L-17 -11C-17 -14 -16 -15 -14 -16Z', '#b9b6c4', { shade: 'M-20 -20H-8L-2 14H-20Z' }) + form('M1 -8c3-4 8 0 5 4l-4 4l-5-2c-3-3 1-8 4-6Z', '#fbf3e4', { w: 1.5 }));
      case 'librarian': return g([['#c26f62', 4], ['#eec27e', -5], ['#7fa3bf', -14]].map(b => form(`M-13 ${b[1]}L15 ${b[1] - 5}C18 ${b[1] - 2} 18 ${b[1] + 2} 16 ${b[1] + 4}L-12 ${b[1] + 9}C-16 ${b[1] + 7} -16 ${b[1] + 2} -13 ${b[1]}Z`, b[0], { w: 2.4, in: `<path d="M8 ${b[1] - 8}L20 ${b[1] - 10}V${b[1] + 8}L10 ${b[1] + 9}Z" fill="#fbf3e4"/>` })).join(''));
    }
    return '';
  };
  /* ---- bags ---- */
  const bk = c.bagC;
  const crossStrap = back ? 'M87 124C96 146 110 166 124 180' : 'M117 124C108 146 94 164 76 178';
  const cross = () => line(crossStrap, INK, 6.4) + line(crossStrap, bk, 3) + (back
    ? form('M114 174h20q4 0 4 5l-1 14q-1 5-6 5h-14q-5 0-5-5l-1-14q0-5 3-5Z', bk, { shade: 'M106 170h10v34h-10Z' })
    : form('M66 172h22q4 0 4 5l-1 15q-1 5-6 5h-16q-5 0-5-5l-1-15q0-5 3-5Z', bk, { shade: 'M58 168h12v34h-12Z', in: `<path d="M60 170h36v11q-18 8-36 0Z" fill="${lt(bk, .2)}"/>` + line('M60 181q18 8 36 0', INK, 1.8) }) + dot(77.5, 184, 2.2, '#eec27e'));
  const pack = () => back
    ? form('M80 132C82 122 118 122 121 132C126 148 126 166 123 180C112 186 90 186 78 180C75 164 76 148 80 132Z', bk, { shade: 'M66 116H90C84 140 84 166 90 190H66Z', in: line('M76 146C90 152 110 152 126 146', INK, 1.8) }) + form('M88 158C96 161 106 161 114 158L113 175C104 178 98 178 89 175Z', lt(bk, .22), { w: 2.2 })
    : form('M80 128C62 126 58 146 59 164C60 178 68 184 80 182Z', bk, { shade: 'M50 120H68V190H50Z' });
  const packStrap = () => back ? '' : line('M88 123C83 136 82 150 84 162M116 123C121 136 122 150 120 162', INK, 7) + line('M88 123C83 136 82 150 84 162M116 123C121 136 122 150 120 162', bk, 3.4);

  /* ---- head ---- */
  const hc = c.hairC, face = () => {
    const y = 95, eyeC = SKIN.indexOf(sk) > 5 ? '#1f1517' : '#3b2b2b', X = [96, 128]; let s = '';
    const blush = mix(sk, '#e2685f', c.expr === 'shy' ? .52 : .34);
    s += dot(86, 107, 7.5, blush, 4.4) + dot(135, 107, 5.6, blush, 4.2);
    const bd = c.detail === 'beard'; if (bd) s += form(beard, c.hair === 'bald' ? '#6b4a3e' : hc, { w: 2.4, shade: 'M60 90H88C88 108 96 120 112 130H60Z' });
    const mC = bd ? '#fbe0cf' : eyeC;
    const e = o.blink ? 'closed' : c.expr;
    const open = x => dot(x, y, 3.3, eyeC, 4.7) + dot(x + 1.1, y - 1.8, 1.1, '#fffaf0');
    const arcUp = x => line(`M${x - 5} ${y + 1}q5 -6 10 0`, eyeC, 2.6), arcDn = x => line(`M${x - 5} ${y}q5 4 10 0`, eyeC, 2.6);
    s += e === 'joy' ? X.map(arcUp).join('') : e === 'closed' ? X.map(arcDn).join('') : e === 'wink' ? open(X[0]) + arcUp(X[1]) :
      e === 'sleepy' ? X.map(x => dot(x, y + 1.6, 3.2, eyeC, 3) + line(`M${x - 5.5} ${y - .8}h11`, eyeC, 2.4)).join('') : X.map(open).join('');
    const br = dk(c.hair === 'bald' ? '#6b4a3e' : hc, .3), by = 0;
    s += line(`M91 ${85 + by}q5 ${by ? -1 : -3} 10 ${by ? -2 : 0}M124 ${85 - by}q4 ${by ? 0 : -3} 8 ${by ? 2 : 0}`, br, 2.2);
    s += { smile: line('M108 106q5 5 10 0', mC, 2.3), calm: line('M110 108h6', mC, 2.3), sleepy: dot(113, 109, 2.4, bd ? mC : '#a5524d', 2), shy: line('M110 107q3 3 6 0', mC, 2.2), wink: line('M107 105q6 7 12 0', mC, 2.3), joy: form('M106 105C110 107 116 107 120 105C120 114 107 114 106 105Z', '#a5524d', { w: 2.1, in: dot(113, 113, 4, '#e88f86', 2.6) }) }[c.expr] || '';
    s += line('M112.500 100.500q2 .8 1 1.600', dk(sk, .45), 1.8);
    if (c.detail === 'freckles') s += [[83, 102], [88, 104], [92, 101], [131, 102], [135, 104], [138, 101]].map(p => dot(p[0], p[1], 1.2, dk(sk, .42))).join('');
    if (c.detail === 'mole') s += dot(124, 111, 1.5, INK);
    if (old) s += line('M87 100l-5 2M136 100l4 1.500M100 104q-2 4 0 7M126 104q2 3 1 6', dk(sk, .4), 1.6);
    const fh = c.hair === 'bald' ? '#6b4a3e' : hc;
    if (c.detail === 'moustache') s += form('M113 104C108 100 101 103 98 109C104 111 110 110 113 107C116 110 123 111 128 108C125 102 118 100 113 104Z', fh, { w: 2 });
    return s;
  };
  const HEAD = 'M58 86C56 54 78 39 102 39C131 39 147 58 146 85C146 109 128 123 104 123C79 123 60 111 58 86Z';
  const HEADB = 'M57 84C56 54 76 38 102 38C130 38 148 56 147 84C146 108 128 122 102 122C78 122 59 110 57 84Z';
  const ear = (x, y, f) => form(`M${x - 9} ${y}C${x - 10} ${y - 11} ${x + 6} ${y - 13} ${x + 8} ${y - 3}C${x + 9} ${y + 8} ${x - 6} ${y + 13} ${x - 9} ${y}Z`, sk) + (f ? line(`M${x - 4} ${y - 3}q5 -3 6 3`, dk(sk, .4), 1.8) : '');
  const beard = 'M72 100C80 106 92 104 98 103C106 99 120 99 128 103C136 104 142 102 145 96C144 114 128 126 105 126C86 125 74 114 72 100Z';

  /* clip hair under hats so volume never pokes through */
  const under = s => { if (!hatted || !s) return s; const id = 'h' + (++seq); return `<clipPath id="${id}"><path d="M0 60H200V280H0Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

  const hairFront = () => {
    if (scarf || c.hair === 'bald') return '';
    if (H.puff) {
      const edge = 'M50 98C44 92 42 84 46 78C38 70 42 58 50 56C48 44 60 36 68 40C72 28 86 26 92 32C100 24 114 26 118 33C128 28 140 36 140 45C150 46 156 56 151 65C159 72 158 84 151 88C153 94 151 99 147 101C143 96 143 88 141 80C136 86 129 85 126 79C121 86 113 86 110 80C105 87 96 87 94 81C90 88 83 90 79 87C80 95 76 101 71 101C68 109 54 107 50 98Z';
      return hairForm(edge, hc) + strands(H.lines, hc);
    }
    return hairForm(H.front, hc) + strands(H.lines, hc);
  };
  const hairBehind = () => {
    if (scarf || c.hair === 'bald') return '';
    let s = '';
    if (H.puff) s += form(cloud(101, 72, 56, 46, 14, 14.5, .2), dk(hc, .22));
    if (H.behind) s += form(H.behind, H.behindTie ? hc : dk(hc, .2), H.behindTie ? { shade: 'M10 40H40C34 70 40 100 24 130H10Z' } : { in: line('M50 120C48 140 50 156 50 168M150 120C152 140 150 152 150 162', dk(hc, .5), 1.8) }) + (H.behindTie ? tieAt(H.behindTie) : '');
    if (H.deep && !H.behind) s += form('M56 60C44 90 44 112 56 122C80 130 126 130 148 120C158 108 158 84 148 60Z', dk(hc, .22));
    return s;
  };
  const hairBack = () => {
    if (scarf || c.hair === 'bald') return '';
    let s = '';
    if (H.puff) return hairForm(cloud(102, 72, 54, 46, 14, 14.5, .2), hc) + strands([...H.lines, 'M84 92C78 92 77 100 83 101', 'M112 88C118 86 123 92 119 97'], hc);
    const L = H.deep ? ['M74 50C62 74 60 96 66 116', 'M100 36C98 66 98 96 101 122', 'M130 50C140 74 140 96 136 116'] : H.part ? ['M102 26C100 56 100 90 102 116', 'M80 44C70 62 68 84 74 104', 'M126 44C136 62 136 84 130 104'] : ['M84 40C72 60 70 84 76 106', 'M104 34C102 54 102 70 104 86', 'M124 40C136 60 136 84 130 104'];
    s += hairForm(H.back, hc) + strands(L, hc);
    if (H.over) s += form(H.over, hc, { shade: 'M60 50H90C80 84 86 120 98 156H60Z', in: line('M106 62C112 84 108 112 100 134', dk(hc, .5), 1.8) }) + tieAt(H.tie);
    return s;
  };

  /* ---- hats ---- */
  const ht = c.hatC;
  const hat = () => {
    switch (c.hat) {
      case 'cap': return form('M48 68C45 38 70 18 102 18C136 18 157 40 154 66C122 78 80 80 48 68Z', ht, { shade: 'M36 10H72C62 34 60 56 66 84H36Z', in: line('M124 30C134 36 140 44 142 52', lt(ht, .45), 6) + line(back ? 'M102 18V78' : 'M112 18C120 36 120 56 116 78M88 20C74 36 72 56 76 78', dk(ht, .42), 1.8) }) +
        (back ? form('M84 73C88 60 116 60 120 73C110 77 94 77 84 73Z', hc, { w: 2.4 }) + line('M84 74C96 78 108 78 120 74', INK, 7) + line('M84 74C96 78 108 78 120 74', lt(ht, .2), 3.4) : form('M88 73C100 62 136 56 154 60C172 66 182 78 172 85C152 74 116 76 94 83C88 82 86 77 88 73Z', lt(ht, .12), { shade: 'M84 78C110 68 150 68 182 84V96H84Z' })) + form('M97 18c0-6 11-6 11 0Z', ht, { w: 2.4 });
      case 'beanie': return form('M90 16a13 12 0 1 1 26 0a13 12 0 1 1-26 0Z', '#fbf3e4', { shade: 'M86 0H96V30H86Z' }) + form('M50 68C46 36 72 20 102 20C134 20 156 38 153 66C124 82 78 84 50 68Z', ht, { shade: 'M36 10H72C62 34 60 50 62 80H36Z', in: line('M84 24C76 36 74 48 75 62M104 20V62M124 24C132 36 134 48 133 62', dk(ht, .4), 1.8) }) + form('M47 62C80 74 122 74 156 60C160 66 160 74 156 78C124 90 78 91 48 80C44 74 44 68 47 62Z', lt(ht, .3), { shade: 'M36 56H64V96H36Z', in: [62, 78, 94, 110, 126, 142].map(x => line(`M${x} 64v22`, dk(ht, .25), 1.8)).join('') });
      case 'straw': { const s = '#ecca86', oc = line; return form('M24 66C26 46 66 42 102 42C140 42 178 44 180 63C180 82 140 90 102 90C62 90 24 86 24 66Z', s, { shade: 'M20 74C60 88 140 86 184 68V100H20Z', in: oc('M36 68C60 80 146 80 168 64', '#c99f58', 1.8) }) + form('M60 62C56 32 74 14 102 14C132 14 148 32 144 61C120 72 84 72 60 62Z', s, { shade: 'M46 6H78C68 28 68 50 72 80H46Z', in: oc('M72 34C90 40 114 40 134 33M64 46C88 53 118 53 142 45', '#c99f58', 1.6) + `<path d="M50 48C80 60 122 60 152 47V62C122 76 80 76 50 62Z" fill="${ht}"/>` + oc('M50 48C80 60 122 60 152 47', INK, 2) }) + (back ? '' : form('M62 60c-12-10-14 0-8 4c-8 6 2 12 10 2c2 10 12 6 6-2c4-8-4-10-8-4Z', ht, { w: 2.4 })); }
      case 'beret': return form('M46 62C28 46 48 22 84 18C122 13 158 32 156 54C155 66 146 70 136 71C108 78 74 76 46 62Z', ht, { shade: 'M20 10H60C46 36 60 56 88 66C104 72 130 70 150 66V90H20Z', in: line('M118 26C130 29 138 34 142 40', lt(ht, .45), 6) }) + line('M92 18C91 12 94 9 97 8', INK, 5);
      case 'phones': return line('M58 90C46 44 70 18 102 18C136 18 158 44 149 88', INK, 11) + line('M58 90C46 44 70 18 102 18C136 18 158 44 149 88', ht, 5.4) + form('M48 92C48 78 72 76 74 92C76 110 70 116 62 116C52 116 47 106 48 92Z', ht, { shade: 'M40 76H56C52 92 54 106 60 120H40Z' }) + dot(63, 97, 5, lt(ht, .45), 7) + form('M144 82C150 78 158 82 157 94C156 106 150 110 144 106Z', ht);
      case 'bow': { const x = back ? 128 : 74, y = 38; return form(`M${x} ${y}C${x - 10} ${y - 18} ${x - 27} ${y - 12} ${x - 24} ${y + 2}C${x - 24} ${y + 14} ${x - 8} ${y + 14} ${x} ${y}Z`, ht, { shade: `M${x - 30} ${y + 2}h30v16h-30Z` }) + form(`M${x} ${y}C${x + 8} ${y - 19} ${x + 26} ${y - 17} ${x + 24} ${y - 3}C${x + 24} ${y + 10} ${x + 10} ${y + 12} ${x} ${y}Z`, ht, { shade: `M${x} ${y}h30v16h-30Z` }) + form(`M${x - 6} ${y - 1}a6 7 0 1 1 12 0a6 7 0 1 1-12 0Z`, lt(ht, .3), { w: 2.4 }); }
      case 'scarf': return back
        ? form('M50 88C42 48 68 23 102 23C138 23 160 50 152 90C158 116 150 138 134 150C112 164 90 162 72 150C54 138 46 114 50 88Z', ht, { shade: 'M30 10H70C56 50 62 100 84 170H30Z', in: line('M58 104C80 122 122 124 148 100M60 122C84 140 120 140 144 118M76 142C92 150 112 150 126 142', dk(ht, .4), 1.8) + line('M116 35C130 38 141 49 145 63', lt(ht, .4), 7) })
        : form('M48 92C40 48 68 23 102 23C140 23 160 50 153 90C156 112 150 132 134 144C112 156 84 154 66 142C50 130 46 112 48 92ZM74 88C74 108 90 119 108 119C128 119 141 107 141 87C140 66 128 54 110 54C90 54 75 66 74 88Z', ht, { shade: 'M30 10H66C54 50 58 90 74 112C90 128 118 130 146 116V160H30Z', in: line('M122 32C136 38 144 50 147 62', lt(ht, .45), 6) + line('M76 116C88 130 116 134 142 120M66 128C84 144 112 146 134 134', dk(ht, .42), 1.8) }).replace(/<path d/g, '<path fill-rule="evenodd" clip-rule="evenodd" d');
    }
    return '';
  };
  const glasses = () => {
    if (c.glasses === 'none' || back) return '';
    const lens = c.glasses === 'square' ? x => `M${x - 11} 87h22q2 0 2 3l-1 9q-1 6-7 6h-10q-6 0-7-6l-1-9q0-3 2-3Z` : x => `M${x - 11.5} 95a11.5 11 0 1 1 23 0a11.5 11 0 1 1-23 0Z`;
    const sh = c.glasses === 'shades', fr = c.glasses === 'round' ? (SKIN.indexOf(sk) > 3 ? '#efc27c' : '#a8703f') : INK;
    return [96, 128].map(x => `<path d="${lens(x)}" fill="${sh ? '#4c4650' : '#fffdf5'}" fill-opacity="${sh ? 1 : .14}" stroke="${fr}" stroke-width="2.600"/>` + (sh ? line(`M${x - 5} 92l5 -4`, '#a99fb0', 2.4) : '')).join('') + line(`M107.500 94q4.500 -3 9 0M84 93L${H.ear && !scarf ? 68 : 80} 91`, fr, 2.6);
  };

  /* ---- assemble, back to front ---- */
  const up = s => s ? `<g transform="translate(0 ${n(bob)})">${s}</g>` : '';
  if (o.shadow !== false) add('shadow', `<ellipse cx="${back ? 103 : 101}" cy="254" rx="44" ry="17" fill="#5d4a6b" opacity=".24"/>`);
  if (!back) {
    add('hair-behind', up(under(hairBehind())));
    if (c.bag === 'backpack') add('bag', up(pack()));
    if (!carry) add('arm-far', up(arm(1)));
    add('leg-far', leg(1)); add('leg-near', leg(0));
    if (c.bottom === 'skirt' && !dress) add('bottom', up(form(skirt, bc, { shade: 'M56 170H84C82 190 82 206 80 230H56Z', in: line('M88 186L82 220M101 186V222M114 186L120 220', dk(bc, .45), 1.8) })));
    if (c.top === 'hoodie') add('hood', up(form('M72 126C70 112 86 108 102 108C120 108 132 114 128 127C116 138 86 138 72 126Z', dk(tc, .1))));
    add('torso', up(torso));
    if (c.bottom === 'overalls' && !dress) add('bib', up(bib));
    if (apron) add('apron', up(line('M92 146L90 122M117 146L116 122', INK, 6) + line('M92 146L90 122M117 146L116 122', apC, 2.8) + form('M90 143C98 146 111 146 120 143L122 160C127 172 129 188 129 202C112 210 92 210 78 203C78 188 81 172 87 161Z', apC, { shade: 'M66 136H92C86 160 88 186 90 214H66Z', in: line('M91 176C100 180 111 180 118 176L118 191Q104 197 91 191Z', dk(apC, .45), 1.8) })));
    if (c.bag === 'backpack') add('bag-strap', up(packStrap()));
    if (c.bag === 'cross') add('bag', up(cross()));
    if (carry) add('arm-far', up(arm(1) + item() + fist()));
    add('arm-near', up(arm(0)));
    if (H.braids && !scarf) add('hair-braids', up(braid(64, 116, hc, -1.5) + braid(141, 114, hc, 1)));
    if (H.buns && !hatted && !scarf) add('hair-buns', up(bun(64, 32, hc) + bun(136, 28, hc)));
    add('head', up(form(HEAD, sk, { shade: 'M40 60H70C66 86 78 110 104 118C122 122 138 116 150 104V130H40Z', in: hatted ? `<path d="M50 60C80 84 124 84 150 66V88C120 96 80 96 50 84Z" fill="${dk(sk, .14)}"/>` : '' })));
    add('face', up(face()));
    add('hair-front', up(under(hairFront())));
    if (H.ear && !scarf && c.hat !== 'phones') add('ear', up(ear(63, 98, 1)));
    add('glasses', up(glasses()));
    add('hat', up(hat()));
  } else {
    if (carry) add('arm-near', up(item() + arm(1)));
    add('arm-far', up(arm(0)));
    add('leg-far', leg(0)); add('leg-near', leg(1));
    if (c.bottom === 'skirt' && !dress) add('bottom', up(form(skirt, bc, { shade: 'M56 170H84C82 190 82 206 80 230H56Z', in: line('M88 186L82 220M101 186V222M114 186L120 220', dk(bc, .45), 1.8) })));
    add('torso', up(torso));
    if (c.bottom === 'overalls' && !dress) add('bib', up(bib));
    if (apron) add('apron', up(line('M77 165C92 171 110 171 124 165', INK, 7) + line('M77 165C92 171 110 171 124 165', apC, 3.4) + form('M101 168c-12-9-17 2-10 5c5 2 8 0 10-3c3 4 7 5 12 3c7-5 0-13-12-5Z', apC, { w: 2.2 })));
    if (!carry) add('arm-near', up(arm(1)));
    if (c.bag === 'cross') add('bag', up(cross()));
    if (c.bag === 'backpack') add('bag', up(pack()));
    if (c.top === 'hoodie') add('hood', up(form('M76 118C78 142 92 150 102 150C114 150 126 142 127 118Z', dk(tc, .1), { shade: 'M66 110H88C88 134 94 146 104 156H66Z' })));
    add('head', up(form(HEADB, sk, { shade: 'M40 60H70C66 86 78 110 104 118C122 122 138 116 150 104V130H40Z' })));
    if (H.buns && !hatted && !scarf) add('hair-buns', up(bun(66, 30, hc) + bun(138, 30, hc)));
    add('hair-back', up(under(hairBack())));
    if (H.ear && !scarf && c.hat !== 'phones') add('ear', up(ear(144, 97)));
    if (H.braids && !scarf) add('hair-braids', up(braid(64, 112, hc, -1) + braid(140, 112, hc, 1)));
    add('hat', up(hat()));
  }
  const flip = dir[1] === 'W' ? ' transform="translate(200 0) scale(-1 1)"' : '';
  return `<g${flip}>` + parts.map(p => `<g data-part="${p[0]}">${p[1]}</g>`).join('') + '</g>';
}
const svg = (cfg, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box || '0 0 200 280'}"${o.size ? ` width="${o.size[0]}" height="${o.size[1]}"` : ''}>${render(cfg, o)}</svg>`;

const PRESETS = [
  DEFAULT,
  { ...DEFAULT, name: 'Theo', age: 31, career: 'developer', traits: ['Night owl', 'Creative'], skin: SKIN[5], hair: 'curly', hairC: HAIRC[0], top: 'hoodie', topC: CLOTH[7], bottom: 'trousers', bottomC: CLOTH[9], shoes: 'sneakers', shoesC: CLOTH[2], glasses: 'round', expr: 'calm' },
  { ...DEFAULT, name: 'Juno', age: 22, career: 'illustrator', traits: ['Creative', 'Shy'], skin: SKIN[0], hair: 'buns', hairC: HAIRC[6], top: 'stripes', topC: CLOTH[4], bottom: 'overalls', bottomC: CLOTH[8], shoes: 'boots', shoesC: CLOTH[11], expr: 'shy', detail: 'freckles' },
  { ...DEFAULT, name: 'Amira', age: 28, career: 'librarian', traits: ['Bookworm', 'Neat'], skin: SKIN[3], top: 'cardigan', topC: CLOTH[6], bottom: 'wide', bottomC: CLOTH[0], shoes: 'loafers', shoesC: CLOTH[11], hat: 'scarf', hatC: CLOTH[3], expr: 'smile' },
  { ...DEFAULT, name: 'Otto', age: 67, career: 'baker', traits: ['Foodie', 'Neat'], skin: SKIN[1], hair: 'side', hairC: HAIRC[9], top: 'shirt', topC: CLOTH[8], bottom: 'trousers', bottomC: CLOTH[11], shoes: 'loafers', shoesC: CLOTH[12], detail: 'moustache', glasses: 'square', expr: 'calm' },
  { ...DEFAULT, name: 'Wren', age: 26, career: 'florist', traits: ['Outgoing', 'Cheerful'], skin: SKIN[6], hair: 'braids', hairC: HAIRC[0], top: 'dress', topC: CLOTH[1], shoes: 'boots', shoesC: CLOTH[4], hat: 'straw', hatC: CLOTH[4], expr: 'joy' },
  { ...DEFAULT, name: 'Kai', age: 19, career: 'none', traits: ['Outgoing', 'Night owl'], skin: SKIN[2], hair: 'tousled', hairC: HAIRC[1], top: 'tee', topC: CLOTH[5], bottom: 'shorts', bottomC: CLOTH[12], shoes: 'sneakers', shoesC: CLOTH[8], hat: 'cap', hatC: CLOTH[8], bag: 'cross', bagC: CLOTH[4], expr: 'wink' },
  { ...DEFAULT, name: 'Sol', age: 35, career: 'none', traits: ['Cheerful', 'Creative'], skin: SKIN[4], hair: 'long', hairC: HAIRC[5], top: 'stripes', topC: CLOTH[10], bottom: 'skirt', bottomC: CLOTH[9], shoes: 'boots', shoesC: CLOTH[11], bag: 'backpack', bagC: CLOTH[1], expr: 'smile' }
];
const api = { render, svg, OPT, SKIN, HAIRC, CLOTH, DEFAULT, PRESETS, TRAITS: ['Cheerful', 'Shy', 'Neat', 'Creative', 'Foodie', 'Night owl', 'Bookworm', 'Outgoing'], lib: { INK, form, line, dot, cloud, mix, dk, lt } };
if (typeof module !== 'undefined') module.exports = api; else root.Chibi = api;
})(typeof window !== 'undefined' ? window : globalThis);
