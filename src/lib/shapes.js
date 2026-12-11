/**
 * 3D point shapes for the particle stage. Each returns a Float32Array of
 * [x, y, z, tone] per point, roughly inside a 3 x 2 x 3 box.
 * tone: 0 white, 1 warm, -1 sky blue.
 */
const TAU = Math.PI * 2;

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fills n points from weighted parts: [weight, () => [x, y, z, tone]]. */
function fill(n, parts) {
  const total = parts.reduce((a, [w]) => a + w, 0);
  const out = new Float32Array(n * 4);
  let i = 0; let acc = 0;
  parts.forEach(([w, fn], k) => {
    acc += w;
    const end = k === parts.length - 1 ? n : Math.round((acc / total) * n);
    for (; i < end; i += 1) out.set(fn(), i * 4);
  });
  // shuffle, so neighbouring particles do not travel as one block
  const r = seeded(99);
  for (let a = n - 1; a > 0; a -= 1) {
    const b = Math.floor(r() * (a + 1));
    for (let c = 0; c < 4; c += 1) { const t = out[a * 4 + c]; out[a * 4 + c] = out[b * 4 + c]; out[b * 4 + c] = t; }
  }
  return out;
}

const lerp = (a, b, t) => a + (b - a) * t;
const onLine = (r, a, b, tone, fuzz = 0.006) => {
  const t = r();
  return [0, 1, 2].map((i) => lerp(a[i], b[i], t) + (r() - 0.5) * fuzz).concat(tone);
};

function cloud(n) {
  const r = seeded(5);
  return fill(n, [[1, () => [(r() - 0.5) * 7, (r() - 0.5) * 4.4, (r() - 0.5) * 4, r() > 0.85 ? 1 : -r()]]]);
}

/** A sailplane: ribs and spars like a structural drawing, with a light skin. */
function glider(n) {
  const r = seeded(11);
  const wing = (s, u, top, side) => {
    const chord = lerp(0.62, 0.2, s);
    const lift = 0.14 * s + 0.2 * s ** 7;
    const thick = 0.16 * chord * 2.6 * Math.sqrt(u) * (1 - u);
    return [0.42 - s * 0.34 - u * chord, lift + (top ? thick : -thick * 0.35), side * (0.07 + s * 1.85)];
  };
  const side = () => (r() > 0.5 ? 1 : -1);
  const radius = (p) => 0.15 * Math.max(0, Math.sin(Math.PI * p ** 0.5)) ** 0.75 + 0.02 * (1 - p);
  const body = (p, a) => [1.25 - p * 2.6, Math.cos(a) * radius(p) + p * 0.05, Math.sin(a) * radius(p) * 0.85];
  return fill(n, [
    [30, () => wing(Math.round(r() * 22) / 22, r() ** 1.4, r() > 0.4, side()).concat(0)], // ribs
    [15, () => wing(r(), [0.25, 0.62][Math.floor(r() * 2)], true, side()).concat(-1)], // spars
    [11, () => wing(r(), r() * 0.02, true, side()).concat(1)], // leading edge
    [6, () => wing(r(), 0.985, true, side()).concat(-1)], // trailing edge
    [12, () => wing(r(), r(), true, side()).concat(-0.6)], // skin
    [10, () => body(Math.round(r() * 26) / 26, r() * TAU).concat(0)], // frames
    [9, () => body(r(), (Math.round(r() * 8) / 8) * TAU).concat(-0.7)],
    [3, () => { const p = 0.1 + r() * 0.2; return body(p, (r() - 0.5) * 1.5).concat(1); }], // canopy
    [5, () => { const h = r(); const c = lerp(0.34, 0.24, h); return [-1.02 - h * 0.1 - r() * c, 0.05 + h * 0.4, (r() - 0.5) * 0.012, r() > 0.75 ? 1 : 0]; }], // fin
    [6, () => { const s = r(); const u = r() > 0.4 ? r() : 0; return [-1.1 - s * 0.08 - u * lerp(0.24, 0.12, s), 0.46, side() * s * 0.52, u === 0 ? 1 : 0]; }], // tailplane
  ]);
}

/** A layered neural network. */
function network(n) {
  const r = seeded(23);
  const layers = [5, 9, 12, 9, 3].map((count, l) => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TAU + l * 0.5;
    const rad = [0.6, 0.88, 1, 0.8, 0.4][l] * (count > 8 && i % 3 === 0 ? 0.5 : 1);
    return [-1.45 + l * 0.72, Math.cos(a) * rad, Math.sin(a) * rad * 0.9];
  }));
  const edges = [];
  layers.slice(0, -1).forEach((layer, l) => layer.forEach((a) => {
    for (let k = 0; k < 4; k += 1) edges.push([a, layers[l + 1][Math.floor(r() * layers[l + 1].length)], r() > 0.86]);
  }));
  const nodes = layers.flat();
  return fill(n, [
    [62, () => { const [a, b, hot] = edges[Math.floor(r() * edges.length)]; return onLine(r, a, b, hot ? 1 : -0.9); }],
    [38, () => {
      const c = nodes[Math.floor(r() * nodes.length)]; const y = r() * 2 - 1; const a = r() * TAU; const q = Math.sqrt(1 - y * y) * 0.062;
      return [c[0] + Math.cos(a) * q, c[1] + y * 0.062, c[2] + Math.sin(a) * q, c[0] > 1.3 ? 1 : 0];
    }],
  ]);
}

/** An exchange's order book in 3D: bids on one side, asks on the other. */
function exchange(n) {
  const r = seeded(37);
  const bars = [];
  for (let i = 0; i < 18; i += 1) {
    for (let j = 0; j < 5; j += 1) {
      const d = Math.abs(i - 8.5) / 8.5;
      bars.push({ x: -1.6 + i * 0.188, z: -0.75 + j * 0.375, h: 0.1 + d * 1.15 * (0.6 + r() * 0.6), tone: i < 9 ? -1 : 1 });
    }
  }
  const W = 0.062; const total = bars.reduce((a, b) => a + b.h + 0.3, 0);
  const pick = () => { let t = r() * total; for (const b of bars) { t -= b.h + 0.3; if (t <= 0) return b; } return bars[0]; };
  const sgn = () => (r() > 0.5 ? 1 : -1);
  return fill(n, [
    [50, () => { const b = pick(); return [b.x + sgn() * W, -0.75 + r() * b.h, b.z + sgn() * W * 1.7, b.tone * 0.75]; }],
    [34, () => { const b = pick(); const e = r() > 0.5; return [b.x + (e ? sgn() : r() * 2 - 1) * W, -0.75 + b.h, b.z + (e ? r() * 2 - 1 : sgn()) * W * 1.7, 0]; }],
    [10, () => { const b = pick(); return [b.x + (r() * 2 - 1) * W, -0.75 + b.h, b.z + (r() * 2 - 1) * W * 1.7, b.tone]; }],
    [6, () => [(r() - 0.5) * 3.6, -0.76, (r() - 0.5) * 2, -0.8]],
  ]);
}

/** A web page in its browser window, with parts floating at different depths. */
function website(n) {
  const r = seeded(41);
  const rect = (x, y, w, h, z, tone, weight) => [weight ?? w * h * 60, () => [x + r() * w, y - r() * h, z + (r() - 0.5) * 0.01, tone]];
  const frame = (x, y, w, h, z, tone, weight) => [weight, () => {
    const t = r() * 2 * (w + h);
    const [px, py] = t < w ? [t, 0] : t < w + h ? [w, t - w] : t < 2 * w + h ? [t - w - h, h] : [0, t - 2 * w - h];
    return [x + px, y - py, z, tone];
  }];
  const disc = (x, y, rad, z, tone, weight) => [weight, () => { const a = r() * TAU; const q = Math.sqrt(r()) * rad; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z, tone]; }];
  const hill = (x) => 0.16 + 0.2 * Math.abs(Math.sin(x * 4.1)) + 0.1 * Math.abs(Math.sin(x * 9 + 1));
  return fill(n, [
    frame(-1.5, 1, 3, 2, 0, -0.5, 13), frame(-1.5, 1, 3, 2, -0.16, -1, 5),
    [4, () => [-1.5 + r() * 3, 0.79, 0, -0.5]],
    disc(-1.38, 0.895, 0.035, 0.03, 1, 1.4), disc(-1.27, 0.895, 0.035, 0.03, 0, 1.4), disc(-1.16, 0.895, 0.035, 0.03, -1, 1.4),
    rect(-0.7, 0.93, 1.4, 0.07, 0.02, -0.9, 3),
    rect(-1.3, 0.6, 1.2, 0.13, 0.16, 0, 11), rect(-1.3, 0.41, 0.9, 0.13, 0.16, 0, 9),
    rect(-1.3, 0.2, 1.05, 0.035, 0.1, -0.8, 2.6), rect(-1.3, 0.12, 0.85, 0.035, 0.1, -0.8, 2.2),
    rect(-1.3, 0, 0.46, 0.14, 0.3, 1, 7),
    frame(0.12, 0.64, 1.2, 0.8, 0.24, 0, 5), disc(1, 0.4, 0.12, 0.36, 1, 5),
    [9, () => { const x = r() * 1.2; return [0.12 + x, -0.16 + r() * hill(x), 0.28, -0.9]; }],
    ...[0, 1, 2].flatMap((i) => [frame(-1.3 + i * 0.9, -0.36, 0.8, 0.5, 0.12 + i * 0.06, 0, 3.4), rect(-1.22 + i * 0.9, -0.44, 0.64, 0.2, 0.12 + i * 0.06, -1, 3), rect(-1.22 + i * 0.9, -0.71, 0.42, 0.04, 0.12 + i * 0.06, 0, 1.2)]),
  ]);
}

function paperPlane(n) {
  const r = seeded(53);
  const N = [1.5, 0.05, 0]; const L = [-1.15, 0.32, -0.95]; const R = [-1.15, 0.32, 0.95];
  const CL = [-0.95, 0.12, -0.1]; const CR = [-0.95, 0.12, 0.1]; const K = [-0.8, -0.46, 0];
  const tri = (a, b, c, tone) => () => {
    let u = r(); let v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    // banded like folded paper under a raking light
    u = Math.round(u * 34) / 34;
    if (u + v > 1) v = 1 - u;
    return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * u + (c[i] - a[i]) * v).concat(tone);
  };
  const line = (a, b, t) => () => onLine(r, a, b, t);
  return fill(n, [
    [24, tri(N, L, CL, -0.5)], [24, tri(N, R, CR, 0)], [10, tri(N, CL, K, -1)], [10, tri(N, CR, K, -0.9)],
    [5, line(N, L, 0)], [5, line(N, R, 1)], [4, line(L, CL, 0)], [4, line(R, CR, 1)], [4, line(N, K, 0)], [3, line(CL, K, 0)], [3, line(CR, K, 1)], [3, line(N, CR, 0)],
  ]);
}

/** Generators, plus how each shape is turned towards the viewer (radians). */
export const SHAPES = {
  cloud: { make: cloud, yaw: 0.3, pitch: 0.2, roll: 0, scale: 1.1 },
  glider: { make: glider, yaw: -0.75, pitch: 0.5, roll: 0.2, scale: 1 },
  network: { make: network, yaw: 0.45, pitch: 0.16, roll: 0, scale: 0.92 },
  exchange: { make: exchange, yaw: -0.5, pitch: 0.42, roll: 0, scale: 0.92 },
  website: { make: website, yaw: -0.42, pitch: 0.1, roll: 0.03, scale: 0.9 },
  paperPlane: { make: paperPlane, yaw: -0.6, pitch: 0.5, roll: 0.3, scale: 1 },
};
