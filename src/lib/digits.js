import { biases, sizes, weights } from '../data/digitNet.js';

/** Turns pen strokes (lists of [x, y] points) into the 8 x 8 picture the network was trained on. */
export function toPixels(strokes) {
  const out = new Float32Array(64); const points = strokes.flat();
  if (!points.length) return out;
  const xs = points.map((p) => p[0]); const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = 28 / Math.max(y1 - y0, x1 - x0, 1e-3); // fill the frame, whatever size it was drawn
  const place = ([x, y]) => [16 + (x - (x0 + x1) / 2) * k, 16 + (y - (y0 + y1) / 2) * k];
  const parts = strokes.flatMap((s) => { const p = s.map(place); return p.length === 1 ? [[p[0], p[0]]] : p.slice(1).map((b, i) => [p[i], b]); });
  for (let y = 0; y < 32; y += 1) for (let x = 0; x < 32; x += 1) {
    const inked = parts.some(([a, b]) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const l = dx * dx + dy * dy;
      const t = l ? Math.min(1, Math.max(0, ((x + 0.5 - a[0]) * dx + (y + 0.5 - a[1]) * dy) / l)) : 0;
      return Math.hypot(x + 0.5 - a[0] - dx * t, y + 0.5 - a[1] - dy * t) < 2.2;
    });
    if (inked) out[(y >> 2) * 8 + (x >> 2)] += 1 / 16;
  }
  return out;
}

/** Runs the network. Returns the values in every layer (the last as probabilities) and the links that mattered most. */
export function read(pixels, keep = [110, 70, 24]) {
  const layers = [pixels]; const links = [];
  weights.forEach((w, l) => {
    const [a, b] = [sizes[l], sizes[l + 1]]; const from = layers[l]; const to = Float32Array.from(biases[l]); const all = [];
    for (let i = 0; i < a; i += 1) for (let j = 0; j < b; j += 1) { const v = from[i] * w[i * b + j]; to[j] += v; if (v) all.push([i, j, v]); }
    if (l < weights.length - 1) for (let j = 0; j < b; j += 1) to[j] = Math.max(0, to[j]);
    all.sort((p, q) => Math.abs(q[2]) - Math.abs(p[2]));
    const top = Math.abs(all[0]?.[2] || 1);
    links.push(all.slice(0, keep[l]).map(([i, j, v]) => [i, j, v / top]));
    layers.push(to);
  });
  const last = layers[layers.length - 1]; const high = Math.max(...last); const e = last.map((v) => Math.exp(v - high)); const sum = e.reduce((s, v) => s + v, 0);
  const odds = e.map((v) => v / sum); const best = odds.indexOf(Math.max(...odds));
  // scale hidden layers to 0..1 for drawing
  const shown = layers.map((v, l) => { if (l === 0 || l === layers.length - 1) return l ? odds : v; const m = Math.max(...v) || 1; return v.map((x) => x / m); });
  return { layers: shown, links, best, odds };
}

const arc = (cx, cy, rx, ry, from, to, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const line = (...p) => p.slice(1).flatMap((b, i) => Array.from({ length: 9 }, (_, k) => [p[i][0] + ((b[0] - p[i][0]) * k) / 8, p[i][1] + ((b[1] - p[i][1]) * k) / 8]));
/** Examples written before anyone draws. */
export const EXAMPLES = [
  [[...arc(0.48, 0.32, 0.2, 0.18, 205, 440), ...arc(0.48, 0.67, 0.23, 0.2, -80, 150)]],
  [[...line([0.28, 0.16], [0.72, 0.16], [0.44, 0.86])]],
  [[...arc(0.5, 0.34, 0.21, 0.19, 190, 385), ...line([0.69, 0.43], [0.29, 0.84], [0.74, 0.84])]],
  [[...arc(0.5, 0.5, 0.22, 0.35, -90, 270, 30)]],
  [[...line([0.5, 0.14], [0.26, 0.6], [0.76, 0.6])], [...line([0.62, 0.38], [0.62, 0.88])]],
  [[...line([0.68, 0.15], [0.36, 0.15], [0.33, 0.46]), ...arc(0.49, 0.64, 0.21, 0.22, 225, 500)]],
  [[...arc(0.62, 0.5, 0.3, 0.36, 260, 180, 12), ...arc(0.5, 0.66, 0.18, 0.2, 180, 540, 24)]],
];
