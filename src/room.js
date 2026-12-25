/* Isometric cutaway room, drawn with the same ink, shade and palette rules as the characters.
   Floor tile = 140 x 70 units (2:1). iso(x, y, z): x runs down-right, y runs down-left, z is up. */
(function (root) {
const { form, line, dot, cloud, dk, lt, INK } = (typeof module !== 'undefined' ? require('./chibi.js') : root.Chibi).lib;
const iso = (x, y, z = 0) => [600 + (x - y) * 70, 330 + (x + y) * 35 - z];
const P = (...a) => 'M' + a.map(p => iso(...p).map(v => Math.round(v * 10) / 10).join(' ')).join('L') + 'Z';
const L = (...a) => P(...a).slice(0, -1);
const face = (d, c, o = {}) => form(d, c, { w: 2.6, ...o });
/* box: light top, mid left-facing side, shaded right-facing side */
function box(x, y, z, w, d, h, c, o = {}) {
  return face(P([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]), o.l || c, { in: o.li }) +
    face(P([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]), o.r || dk(c, .2), { in: o.ri }) +
    face(P([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]), o.t || lt(c, .4), { in: o.ti });
}
const N = 7, WH = 330;
function plant(x, y, pot, s = 1) {
  const [X, Y] = iso(x, y);
  return `<g transform="translate(${X} ${Y}) scale(${s})"><ellipse cx="4" cy="2" rx="38" ry="15" fill="#5d4a6b" opacity=".2"/>` +
    line('M0 -40V-110M0 -70L-22 -110M0 -70L24 -104', '#96694a', 6) +
    form(cloud(-26, -112, 24, 20, 9, 9), '#8fae7c', { w: 2.6, shade: 'M-70 -150H-36V-80H-70Z' }) + form(cloud(28, -104, 22, 19, 9, 9), '#7f9b7c', { w: 2.6 }) + form(cloud(2, -138, 28, 24, 10, 10), '#a9c08a', { w: 2.6, shade: 'M-40 -180H-10C-18 -150 -10 -130 0 -100H-40Z' }) +
    line('M-6 -146q8 -6 14 0M10 -132q7 -5 12 1M-32 -114q7 -5 12 1M24 -108q7 -5 12 1', '#5f7d5c', 2) +
    form('M-26 -42H26L19 -2C10 5 -10 5 -19 -2Z', pot, { w: 2.6, shade: 'M-40 -50H-12L-6 10H-40Z' }) + form('M-30 -50C-10 -44 10 -44 30 -50V-40C10 -33 -10 -33 -30 -40Z', lt(pot, .25), { w: 2.6 }) + '</g>';
}
function room() {
  let s = '';
  /* slab */
  s += face(P([0, N, 0], [N, N, 0], [N, N, -26], [0, N, -26]), '#c99a78') + face(P([N, 0, 0], [N, N, 0], [N, N, -26], [N, 0, -26]), '#ab7a66');
  /* floor planks */
  let pl = ''; for (let i = 0; i < 14; i++) { if (i % 3 === 1) pl += `<path d="${P([0, i / 2, 0], [N, i / 2, 0], [N, i / 2 + .5, 0], [0, i / 2 + .5, 0])}" fill="#e6c09b"/>`; pl += line(L([0, i / 2, 0], [N, i / 2, 0]), '#c99a78', 1.6); for (let k = 0; k < 2; k++) { const x = (i * 1.7 + k * 3.4) % N; pl += line(L([x, i / 2, 0], [x, i / 2 + .5, 0]), '#c99a78', 1.6); } }
  s += face(P([0, 0, 0], [N, 0, 0], [N, N, 0], [0, N, 0]), '#ecccaa', { in: pl + `<path d="${P([1.2, 0, 0], [3.7, 0, 0], [6.4, 4.2, 0], [3.9, 4.2, 0])}" fill="#fff1cf" opacity=".5"/><path d="${P([0, 0, 0], [.35, 0, 0], [.35, N, 0], [0, N, 0])}" fill="#b98a7c" opacity=".35"/>` });
  /* left wall (x = 0) and right wall (y = 0) */
  let st = ''; for (let i = 0; i < 14; i++) if (i % 2) st += `<path d="${P([0, i / 2, 0], [0, i / 2 + .5, 0], [0, i / 2 + .5, WH], [0, i / 2, WH])}" fill="#dfa7a2"/>`;
  const wain = (a, b, c1) => `<path d="${P([...a, 0], [...b, 0], [...b, 92], [...a, 92])}" fill="${c1}"/>` + line(L([...a, 92], [...b, 92]), INK, 2) + line(L([...a, 84], [...b, 84]), dk(c1, .3), 1.6) + line(L([...a, 14], [...b, 14]), INK, 1.8);
  let wl = '', wr = ''; for (let i = 1; i < 14; i++) { wl += line(L([0, i / 2, 14], [0, i / 2, 84]), '#c9ab9a', 1.6); wr += line(L([i / 2, 0, 14], [i / 2, 0, 84]), '#d9c2ac', 1.6); }
  s += face(P([0, 0, 0], [0, N, 0], [0, N, WH], [0, 0, WH]), '#e5b3ad', { in: st + wain([0, 0], [0, N], '#e4cdbb') + wl });
  s += face(P([0, 0, 0], [N, 0, 0], [N, 0, WH], [0, 0, WH]), '#f3cdc3', { in: wain([0, 0], [N, 0], '#f6e6d2') + wr });
  /* cut wall tops */
  s += face(P([-.22, -.22, WH], [N, -.22, WH], [N, 0, WH], [0, 0, WH], [0, N, WH], [-.22, N, WH]), '#fbf0df');
  s += face(P([-.22, N, WH], [0, N, WH], [0, N, -26], [-.22, N, -26]), '#f0dcc6') + face(P([N, -.22, WH], [N, 0, WH], [N, 0, -26], [N, -.22, -26]), '#d9bfae');

  /* window on right wall */
  const W = (x, z) => [x, .02, z];
  s += face(P(W(1.5, 122), W(3.9, 122), W(3.9, 282), W(1.5, 282)), '#fbf0df') +
    face(P(W(1.62, 132), W(3.78, 132), W(3.78, 272), W(1.62, 272)), '#b9dbe0', { in: `<path d="${cloud(...iso(2.2, 0, 122), 60, 34, 10, 19)}" fill="#a9c08a"/><path d="${cloud(...iso(3.4, 0, 126), 50, 40, 10, 17)}" fill="#8fae7c"/><path d="${P(W(1.9, 100), W(2.25, 100), W(3.15, 300), W(2.8, 300))}" fill="#fff" opacity=".35"/><path d="${cloud(...iso(2.3, 0, 240), 22, 8, 7, 9)}" fill="#fff8ea"/>` }) +
    line(L(W(2.7, 132), W(2.7, 272)) + L(W(1.62, 210), W(3.78, 210)), INK, 8) + line(L(W(2.7, 132), W(2.7, 272)) + L(W(1.62, 210), W(3.78, 210)), '#fbf0df', 3.4);
  const cur = (a, b, k) => { const [x1, y1] = iso(a, .1, 292), [x2, y2] = iso(b, .1, 292), [x3, y3] = iso(b + k, .1, 128), [x4, y4] = iso(a + k * .4, .1, 128); return form(`M${x1} ${y1}L${x2} ${y2}C${x2 - 4} ${y2 + 80} ${x3 + 4} ${y3 - 60} ${x3} ${y3}q-9 8 -14 -4q-8 6 -${Math.max(6, x3 - x4 - 22)} -4L${x4} ${y4}C${x4 + 4} ${y4 - 80} ${x1 - 4} ${y1 + 70} ${x1} ${y1}Z`, '#f8efe0', { w: 2.4, in: line(`M${x1 + 14} ${y1 + 8}q3 90 -2 178M${x1 + 28} ${y1 + 16}q3 90 -1 176`, '#dcc9b6', 2) }); };
  s += cur(1.2, 1.85, 0) + cur(3.55, 4.2, 0) + line(L([1.05, .12, 294], [4.35, .12, 294]), INK, 8) + line(L([1.05, .12, 294], [4.35, .12, 294]), '#96694a', 3.6);
  s += box(1.4, 0, 114, 2.6, .28, 8, '#fbf0df');
  /* pictures on right wall */
  s += face(P(W(4.9, 176), W(5.8, 176), W(5.8, 272), W(4.9, 272)), '#96694a') + face(P(W(5, 186), W(5.7, 186), W(5.7, 262), W(5, 262)), '#fbf0df', { in: `<path d="${cloud(...iso(5.35, 0, 200), 20, 14, 8, 8)}" fill="#8dbdb8"/>` + dot(...iso(5.45, 0, 240), 7, '#e5a08a') });
  /* clothes rail and shelf on left wall */
  const V = (y, z) => [.02, y, z];
  s += box(0, .5, 262, .5, 2.5, 9, '#c08a55');
  [[2.7, '#7fa3bf', 34], [2.45, '#eec27e', 28], [2.2, '#c26f62', 38]].forEach(b => { s += box(.1, b[0], 271, .3, .2, b[2], b[1]); });
  { const [X, Y] = iso(.25, 1.4, 271); s += form(`M${X - 16} ${Y - 24}h32l-4 26q-12 6 -24 0Z`, '#fbf0df', { w: 2.4 }) + form(cloud(X, Y - 36, 20, 15, 8, 8), '#a9c08a', { w: 2.4 }) + line(`M${X + 12} ${Y - 24}q12 22 6 46M${X - 10} ${Y - 24}q-10 16 -8 32`, '#7f9b7c', 3.4); }
  /* wardrobe rail, free standing */
  s += `<path d="${P([.3, 3.4, 0], [1.1, 3.4, 0], [1.1, 6.5, 0], [.3, 6.5, 0])}" fill="#5d4a6b" opacity=".2"/>`;
  s += box(.3, 3.4, 6, .8, 3, 10, '#c08a55');
  const rail = [[.7, 3.5, 16], [.7, 3.5, 214], [.7, 6.3, 214], [.7, 6.3, 16]];
  s += line(L(...rail), INK, 10) + line(L(...rail), '#96694a', 5);
  ['#8dbdb8', '#eec27e', '#d98d94', '#a9b98a', '#7fa3bf', '#f6ead6'].forEach((c, i) => {
    const [X, Y] = iso(.7, 3.95 + i * .4, 214), l = i % 3 === 1 ? 112 : 84;
    s += line(`M${X} ${Y - 2}v12`, INK, 2.4) + form(`M${X - 6} ${Y + 10}L${X + 8} ${Y + 12}L${X + 24} ${Y + 32}L${X + 15} ${Y + 44}L${X + 12} ${Y + 40}L${X + 15} ${Y + l}C${X} ${Y + l + 6} ${X - 12} ${Y + l} ${X - 19} ${Y + l - 8}L${X - 14} ${Y + 34}L${X - 19} ${Y + 36}L${X - 26} ${Y + 24}Z`, c, { w: 2.4, shade: `M${X - 30} ${Y}h20v140h-20Z`, in: i % 2 ? line(`M${X - 30} ${Y + 52}l60 10M${X - 30} ${Y + 66}l60 10`, lt(c, .6), 4) : '' });
  });
  s += box(.45, 3.7, 16, .5, .7, 22, '#d98d94') + box(.45, 4.8, 16, .5, .9, 26, '#f6ead6');
  /* dresser with round mirror on the right wall */
  s += `<path d="${P([4.6, .2, 0], [6.6, .2, 0], [6.6, 1.3, 0], [4.6, 1.3, 0])}" fill="#5d4a6b" opacity=".2"/>`;
  const F = (x, z) => [x, 1.05, z], dr = [];
  for (const x of [4.62, 5.5]) for (const z of [14, 50]) dr.push(line(P(F(x, z), F(x + .8, z), F(x + .8, z + 28), F(x, z + 28)), '#a9705a', 2) + dot(...iso(x + .4, 1.05, z + 14), 3.4, '#eec27e'));
  s += box(4.5, .15, 0, 1.9, .9, 88, '#c98d70', { li: dr.join('') });
  { const [X, Y] = iso(5.9, .45, 88); s += form(`M${X - 10} ${Y - 14}h22l-3 18q-8 4 -16 0Z`, '#8dbdb8', { w: 2.4 }) + line(`M${X} ${Y - 14}V${Y - 40}M${X + 2} ${Y - 14}l10 -20`, '#7f9b7c', 3) + form(cloud(X, Y - 44, 9, 9, 6, 5), '#e5a08a', { w: 2.2 }) + form(cloud(X + 14, Y - 36, 7, 7, 6, 4), '#eec27e', { w: 2.2 }); }
  { const [X, Y] = iso(4.95, .5, 88); s += form(`M${X - 5} ${Y - 14}h10v12q-5 3 -10 0Z`, '#96694a', { w: 2.4 }) + form(`M${X - 27} ${Y - 42}a27 30 0 1 1 54 0a27 30 0 1 1 -54 0Z`, '#96694a', { w: 2.6 }) + form(`M${X - 20} ${Y - 42}a20 23 0 1 1 40 0a20 23 0 1 1 -40 0Z`, '#cfe3e4', { w: 2.2, in: line(`M${X - 14} ${Y - 28}l22 -34`, '#fff', 7) }); }
  /* rug under the character */
  const c = iso(3.75, 3.75), el = (k, f, w) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${218 * k}" ry="${109 * k}" fill="${f}" ${w ? `stroke="${INK}" stroke-width="2.600"` : ''}/>`;
  s += el(1.03, '#7b5a63').replace('fill=', 'opacity=".18" transform="translate(4 8)" fill=') + el(1, '#8dbdb8', 1) + el(.88, '#f6ead6') + el(.8, '#a7cdc7') + el(.42, '#f6ead6') + el(.36, '#e5b3ad');
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; s += dot(c[0] + Math.cos(a) * 134, c[1] + Math.sin(a) * 67, 5, '#f6ead6', 3); }
  s += plant(6.35, 3.0, '#d98d94', 1.15);
  /* a sleeping cat and a stool with shoes, front corner */
  { const [X, Y] = iso(1.9, 6.1); s += `<ellipse cx="${X + 2}" cy="${Y + 6}" rx="42" ry="17" fill="#5d4a6b" opacity=".2"/>` + form(`M${X - 38} ${Y - 4}C${X - 40} ${Y - 34} ${X + 20} ${Y - 42} ${X + 36} ${Y - 14}C${X + 44} ${Y + 8} ${X + 10} ${Y + 14} ${X - 10} ${Y + 12}C${X - 28} ${Y + 12} ${X - 37} ${Y + 6} ${X - 38} ${Y - 4}Z`, '#f6ead6', { w: 2.6, in: `<path d="M${X - 20} ${Y - 40}q22 14 8 28q-16 6 -34 -4Z" fill="#e0a868"/>` }) + form(`M${X + 2} ${Y - 8}L${X + 1} ${Y - 27}L${X + 13} ${Y - 19}L${X + 25} ${Y - 19}L${X + 36} ${Y - 26}L${X + 37} ${Y - 7}C${X + 38} ${Y + 10} ${X + 2} ${Y + 10} ${X + 2} ${Y - 8}Z`, '#f6ead6', { w: 2.6, in: `<path d="M${X + 20} ${Y - 30}h24v18q-14 4 -20 -4Z" fill="#e0a868"/>` }) + line(`M${X + 9} ${Y - 5}q3 3 6 0M${X + 24} ${Y - 5}q3 3 6 0M${X + 18} ${Y}l2 1l2 -1`, INK, 2) + line(`M${X - 34} ${Y + 4}q20 18 46 6`, INK, 9) + line(`M${X - 34} ${Y + 4}q20 18 46 6`, '#e0a868', 4.4); }
  return s;
}
const api = { room, iso, box, P, L, face, plant, spot: iso(3.75, 3.75) };
if (typeof module !== 'undefined') module.exports = api; else root.Room = api;
})(typeof window !== 'undefined' ? window : globalThis);
