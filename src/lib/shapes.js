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

/** A market stall for Past Perfect: striped awning, counter with goods, and a price tag on a string. */
function shop(n) {
  const r = seeded(37);
  const sgn = () => (r() > 0.5 ? 1 : -1);
  const STRIPES = 9; const HW = 1.3; const BACK = -0.55; const FRONT = 0.5;
  const tone = (s) => (s % 2 ? 0 : 1);
  const awning = (x, v) => [x * (HW + v * 0.12), 0.95 - v * 0.42 - 0.07 * Math.sin(v * Math.PI), lerp(BACK, FRONT + 0.3, v)];
  const stripe = (x) => Math.min(STRIPES - 1, Math.floor(((x + 1) / 2) * STRIPES));
  const line = (w, p, q, t) => [w, () => onLine(r, p, q, t, 0.016)];
  // a box drawn as its edges plus a light fill on the faces you can see
  const box = (w, [x, y, z], [a, b, c], t) => [w, () => {
    const p = [r(), r(), r()]; const axis = Math.floor(r() * 3);
    if (r() < 0.62) p.forEach((_, i) => { if (i !== axis) p[i] = Math.round(p[i]); }); else p[[1, 2, 2][axis]] = 1;
    return [x + p[0] * a, y + p[1] * b, z + p[2] * c, t];
  }];
  const ball = (w, x, y, z, q, t) => [w, () => { const h = r() * 2 - 1; const a = r() * TAU; const k = Math.sqrt(1 - h * h) * q; return [x + Math.cos(a) * k, y + h * q, z + Math.sin(a) * k, t]; }];
  const tag = (u, v) => [1.56 + u * 0.24, 0.12 - v * 0.58, 0.62]; // u -1 to 1, v 0 (top) to 1
  const out = fill(n, [
    [27, () => { const x = r() * 2 - 1; return awning(x, r()).concat(tone(stripe(x))); }],
    [9, () => { // scalloped edge
      const s = Math.floor(r() * STRIPES); const u = r() * 2 - 1; const [, y, z] = awning(0, 1);
      return [(((s + 0.5 + u * 0.5) / STRIPES) * 2 - 1) * (HW + 0.12), y - r() * 0.17 * Math.sqrt(1 - u * u), z, tone(s)];
    }],
    ...[-1, 1].flatMap((s) => [line(2, [s * HW, -0.95, FRONT], [s * HW, 0.6, FRONT], 0), line(2, [s * HW, -0.95, BACK], [s * HW, 0.95, BACK], -0.8)]),
    [8, () => [(r() * 2 - 1) * HW, Math.round(r() * 9) / 9 * 1.15 - 0.2, BACK, -1]], // boards at the back
    line(2, [-0.95, 0.28, BACK + 0.12], [0.95, 0.28, BACK + 0.12], 0),
    ...[-0.75, -0.45, 0.1, 0.4, 0.7].map((x, i) => box(1.3, [x - 0.09, 0.29, BACK + 0.08], [0.17, [0.22, 0.14, 0.26, 0.17, 0.22][i], 0.14], i % 2 ? 1 : 0)),
    [13, () => [(r() * 2 - 1) * 1.2, -0.28 - Math.round(r() * 7) / 7 * 0.66, FRONT, -0.75]], // counter
    box(8, [-1.26, -0.28, FRONT - 0.42], [2.52, 0.05, 0.46], 0),
    box(3, [-1, -0.22, 0.2], [0.34, 0.26, 0.22], 0), ball(2.4, -0.4, -0.1, 0.3, 0.12, 1), box(2.4, [-0.12, -0.22, 0.2], [0.24, 0.38, 0.18], -0.7), ball(1.8, 0.37, -0.13, 0.3, 0.1, 0), box(3, [0.62, -0.22, 0.16], [0.42, 0.18, 0.28], 1),
    line(1.2, [1.42, 0.5, 0.78], tag(0, 0.1), 0),
    [5, () => { const v = r(); const w = Math.min(1, 0.35 + v * 2.6); return tag((r() > 0.55 ? sgn() : r() * 2 - 1) * w, v).concat(1); }],
    [2, () => tag((r() * 2 - 1) * 0.6, [0.5, 0.68][Math.floor(r() * 2)]).map((v, i) => (i === 2 ? v + 0.05 : v)).concat(0)],
  ]);
  for (let i = 0; i < out.length; i += 4) out[i] -= 0.2; // stall and tag, centred together
  return out;
}

/** The portfolio as four floating tiles: a neural network, a trading chart, a web page and a plane. */
function portfolio(n) {
  const r = seeded(41);
  const W = 1.46; const H = 0.94;
  const tile = (cx, cy, z, tone, parts) => {
    const at = (x, y, t, lift = 0.09) => [cx + x, cy + y, z + lift, t];
    const seg = (w, p, q, t) => [w, () => { const [x, y, , k] = onLine(r, [...p, 0], [...q, 0], t, 0.012); return at(x, y, k); }];
    const rect = (w, x, y, a, b, t) => [w, () => at(x + r() * a, y - r() * b, t)];
    const disc = (w, x, y, q, t) => [w, () => { const a = r() * TAU; const k = Math.sqrt(r()) * q; return at(x + Math.cos(a) * k, y + Math.sin(a) * k, t, 0.13); }];
    const frame = (w, t, back) => [w, () => { const k = r() * (W + H); const s = r() > 0.5 ? 0.5 : -0.5; return k < W ? at(k - W / 2, s * H, t, back) : at(s * W, k - W - H / 2, t, back); }];
    return [frame(6, tone, 0), frame(2.4, -1, -0.12), [0.9, () => at((r() - 0.5) * W, (r() - 0.5) * H, -1, 0)], ...parts({ seg, rect, disc })];
  };
  const net = ({ seg, disc }) => {
    const layers = [[-0.5, 3], [-0.17, 4], [0.17, 4], [0.5, 2]].map(([x, c]) => Array.from({ length: c }, (_, i) => [x, (i - (c - 1) / 2) * 0.22]));
    return [
      ...layers.slice(0, -1).flatMap((l, i) => l.flatMap((p, j) => layers[i + 1].map((q, k) => seg(0.34, p, q, (i + j + k) % 5 === 0 ? 1 : -0.8)))),
      ...layers.flatMap((l, i) => l.map(([x, y]) => disc(0.85, x, y, 0.045, i === 3 ? 1 : 0))),
    ];
  };
  const chart = ({ seg, rect }) => [-0.2, -0.1, -0.16, -0.02, 0.06, -0.01, 0.12, 0.2].flatMap((y, i, all) => {
    const x = -0.56 + i * 0.16; const prev = i ? all[i - 1] : -0.28; const up = y > prev; const top = Math.max(y, prev) + 0.03;
    return [rect(1.9, x - 0.05, top, 0.1, Math.abs(y - prev) + 0.06, up ? -0.85 : 1), seg(0.4, [x, top + 0.1], [x, top - Math.abs(y - prev) - 0.14], 0)];
  });
  const page = ({ seg, rect, disc }) => [
    seg(1.6, [-W / 2, 0.33], [W / 2, 0.33], 0), disc(0.35, -0.64, 0.4, 0.028, 1), disc(0.35, -0.55, 0.4, 0.028, 0), disc(0.35, -0.46, 0.4, 0.028, -1),
    rect(2.6, -0.6, 0.23, 0.6, 0.09, 0), rect(2, -0.6, 0.1, 0.44, 0.09, 0), rect(1.1, -0.6, -0.06, 0.3, 0.09, 1),
    rect(3.6, 0.16, 0.23, 0.44, 0.38, -0.9), disc(0.9, 0.46, 0.11, 0.06, 1),
    ...[0, 1, 2].map((i) => rect(1.1, -0.6 + i * 0.42, -0.23, 0.36, 0.14, i === 1 ? 0 : -0.7)),
  ];
  const plane = ({ seg }) => { // the same glider, seen from above
    const turn = ([x, y]) => [x * 0.86 - y * 0.5, x * 0.5 + y * 0.86]; const s = (w, p, q, t) => seg(w, turn(p), turn(q), t);
    return [
      ...[-0.018, 0, 0.018].map((d) => s(1, [-0.36, d * 0.4], [0.36, d], 0)),
      ...[0, 0.25, 0.5, 0.75, 1].flatMap((k) => [-1, 1].map((d) => s(1.5, [0.18 - k * 0.17, d * 0.02], [0.08 - k * 0.07, d * 0.6], k ? -0.5 : 1))),
      ...[-1, 1].map((d) => s(0.7, [-0.32, 0], [-0.36, d * 0.17], 1)), s(1, [-0.36, -0.17], [-0.36, 0.17], 0),
    ];
  };
  return fill(n, [
    ...tile(-0.8, 0.54, 0.06, 0, net), ...tile(0.8, 0.54, -0.06, -0.4, chart),
    ...tile(-0.8, -0.54, -0.06, -0.4, plane), ...tile(0.8, -0.54, 0.06, 0, page),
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
  shop: { make: shop, yaw: -0.42, pitch: 0.2, roll: 0, scale: 0.84 },
  portfolio: { make: portfolio, yaw: -0.3, pitch: 0.08, roll: 0.02, scale: 0.92 },
  paperPlane: { make: paperPlane, yaw: -0.6, pitch: 0.5, roll: 0.3, scale: 1 },
};
