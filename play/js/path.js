/* Finding a way on foot. Path.make({ x0, y0, x1, y1, step, cost }) lays a grid over an area; cost(x, y) is how hard a spot is to walk on:
   1 for a pavement, more for a road, 0 when it is blocked. route(from, to) gives the points to walk through, ending at the nearest free spot. */
(function (root) {
function make({ x0, y0, x1, y1, step = .25, cost }) {
  const N = Math.round((x1 - x0) / step) + 1, M = Math.round((y1 - y0) / step) + 1, size = N * M, C = new Float32Array(size), pt = i => [x0 + i % N * step, y0 + Math.floor(i / N) * step];
  for (let i = 0; i < size; i++) C[i] = cost(...pt(i));
  /* only the largest connected area counts, so a click on an island leads to the shore nearest to it */
  const land = new Int32Array(size), near8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]; let best = 0, most = 0, id = 0;
  const steps = (i, f) => { const x = i % N, y = (i - x) / N; for (const [a, b] of near8) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= N || Y >= M) continue; const j = Y * N + X; if (!C[j] || (a && b && (!C[y * N + X] || !C[Y * N + x]))) continue; f(j, a && b ? 1.4142 : 1); } };
  for (let i = 0; i < size; i++) if (C[i] && !land[i]) { id++; let n = 0; const q = [i]; land[i] = id; while (q.length) { const k = q.pop(); n++; steps(k, j => { if (!land[j]) { land[j] = id; q.push(j); } }); } if (n > most) { most = n; best = id; } }
  function near(x, y) { const cx = Math.max(0, Math.min(N - 1, Math.round((x - x0) / step))), cy = Math.max(0, Math.min(M - 1, Math.round((y - y0) / step))); let b = -1, q = 1e9; for (let r = 0; r < Math.max(N, M); r++) { if (b >= 0 && r > q + 1) break; for (let Y = cy - r; Y <= cy + r; Y++) { if (Y < 0 || Y >= M) continue; const edge = Y === cy - r || Y === cy + r; for (let X = cx - r; X <= cx + r; X += edge || !r ? 1 : 2 * r) { if (X < 0 || X >= N) continue; const i = Y * N + X; if (land[i] !== best) continue; const p = pt(i), d = Math.hypot(p[0] - x, p[1] - y) / step; if (d < q) { q = d; b = i; } } } } return b; }
  /* the effort of a straight line, or Infinity when something is in the way */
  function line(a, b) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(len / step * 3)); let s = 0; for (let i = 0; i <= n; i++) { const c = cost(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (!c) return Infinity; s += c; } return s / (n + 1) * len; }
  function route(from, to) {
    const free = cost(...to) && land[near(...to)] === best, e = near(...to), end = free && Math.hypot(pt(e)[0] - to[0], pt(e)[1] - to[1]) < step * 1.5 ? to : pt(e); if (line(from, end) <= Math.hypot(end[0] - from[0], end[1] - from[1]) * 1.01) return [end];
    const s = near(...from), G = new Float32Array(size).fill(Infinity), P = new Int32Array(size).fill(-1), done = new Uint8Array(size), [ex, ey] = pt(e), H = [], hs = i => { const p = pt(i); return Math.hypot(p[0] - ex, p[1] - ey) / step; };
    const push = (i, f) => { let k = H.length; H.push([f, i]); while (k) { const p = k - 1 >> 1; if (H[p][0] <= f) break; H[k] = H[p]; k = p; } H[k] = [f, i]; }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[k] = H[c]; k = c; } H[k] = l; } return t[1]; };
    G[s] = 0; push(s, hs(s)); while (H.length) { const i = pop(); if (done[i]) continue; done[i] = 1; if (i === e) break; steps(i, (j, w) => { const g = G[i] + w * (C[i] + C[j]) / 2; if (g < G[j]) { G[j] = g; P[j] = i; push(j, g + hs(j)); } }); }
    const raw = []; for (let i = e; i >= 0; i = P[i]) raw.unshift(i); if (raw[0] !== s) return [];
    /* cut corners where the straight line is no harder than the grid's way */
    const out = [], pts = raw.map(pt); pts[pts.length - 1] = end; let at = from, k = 0; while (k < pts.length) { let j = Math.min(pts.length - 1, k + 160); for (; j > k; j--) if (line(at, pts[j]) <= ((G[raw[j]] - G[raw[k]]) * step + Math.hypot(pts[k][0] - at[0], pts[k][1] - at[1]) * (cost(...at) || 1)) * 1.03) break; out.push(pts[j]); at = pts[j]; k = j + 1; } return out;
  }
  return { route, free: (x, y) => cost(x, y) > 0, near: (x, y) => pt(near(x, y)) };
}
const api = { make };
if (typeof module !== 'undefined') module.exports = api; else root.Path = api;
})(typeof window !== 'undefined' ? window : globalThis);
