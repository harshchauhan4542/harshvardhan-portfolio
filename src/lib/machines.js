import { C, lerp, stretch, times } from './world';

/** The Projects page's world: each engineering project as a working machine on its own platform. */
const G = { deck: '#B4C3E6', deckLow: '#8C9DC8', hull: '#33467C', hullLow: '#24345F', green: '#3FD08F', red: '#FF6B57', hide: '#A9662F' };

function platform(m, accent, r = 7) {
  m.tube(0, -0.4, 0, r, r, 0.4, G.deck, 36); m.tube(0, -0.62, 0, r + 0.06, r + 0.06, 0.22, accent, 36, 1); m.tube(0, -1.1, 0, r - 0.2, r, 0.48, G.deckLow, 36);
  m.tube(0, -2.3, 0, r * 0.62, r * 0.9, 1.2, G.hull, 24); m.tube(0, -3.6, 0, r * 0.34, r * 0.52, 1.3, G.hullLow, 18); m.tube(0, -3.9, 0, r * 0.24, r * 0.3, 0.3, accent, 18, 1);
  times(12, (i) => { const a = (i / 12) * Math.PI * 2; m.at(Math.sin(a) * r * 0.8, -1.8, Math.cos(a) * r * 0.8, a, () => m.box(0, 0, 0, 0.7, 0.3, 0.3, C.lamp, 1)); });
}
const robot = (m, x, z, turn, color) => m.at(x, 0, z, turn, () => {
  m.tube(0, 0, 0, 0.42, 0.3, 0.3, C.navy, 10); m.box(0, 0.3, 0, 0.85, 0.85, 0.6, color); m.box(0, 0.5, 0.31, 0.45, 0.3, 0.04, C.lamp, 1);
  m.box(0, 1.25, 0, 0.75, 0.55, 0.55, C.white); m.box(0, 1.38, 0.28, 0.56, 0.24, 0.04, C.navy); [-0.14, 0.14].forEach((e) => m.box(e, 1.43, 0.3, 0.11, 0.13, 0.04, G.green, 1));
  m.tube(0, 1.8, 0, 0.03, 0.03, 0.3, C.steel, 5); m.ball(0, 2.15, 0, 0.1, C.orange, { glow: 1 }); [-1, 1].forEach((s) => m.bar([s * 0.45, 0.95, 0], [s * 0.62, 0.45, 0.3], 0.15, C.steel));
});

/* ---------- the machines; local +z faces the camera ---------- */

/** PayPilot: five entry points run into one gate; only then does money reach the vault. */
const LANES = [-3.3, -1.75, -0.2, 1.35, 2.9];
const merge = (z) => z * 0.16 - 0.17; // where a lane joins the main belt
function checkout(m) {
  platform(m, G.green);
  LANES.forEach((z, i) => {
    m.at(-5.1, 0, z, Math.PI / 2, () => { m.box(0, 0, 0, 1.15, 1.5, 0.8, [C.orange, C.gold, C.blue, C.coral, C.sky][i]); m.box(0, 0.22, 0.41, 0.72, 0.85, 0.04, C.navy); m.box(0, 1.18, 0.41, 0.72, 0.16, 0.04, C.white, 1); });
    m.bar([-4.6, 0.14, z], [-1.7, 0.14, merge(z)], 0.42, C.steel);
  });
  m.box(1, 0, -0.2, 6, 0.28, 1.1, C.steel); m.box(1, 0.28, -0.2, 6, 0.05, 0.8, C.navy);
  m.at(0.2, 0, -0.2, 0, () => { // the gate
    [-1, 1].forEach((s) => { m.box(0, 0, s * 1.15, 1.1, 2.9, 0.7, C.white); m.box(0, 0.4, s * 1.51, 0.5, 2, 0.04, G.green, 1); });
    m.box(0, 2.6, 0, 1.4, 0.85, 3.2, C.blue); m.box(0, 2.85, 1.62, 0.9, 0.34, 0.05, G.green, 1); m.tube(0, 3.45, 0, 0.3, 0.22, 0.35, G.green, 10, 1);
  });
  m.at(4.7, 0, -0.5, 0, () => { // the vault
    m.box(0, 0, 0, 2.5, 2.9, 2.5, C.navy); m.box(0, 2.9, 0, 2.7, 0.2, 2.7, C.gold);
    m.at(0.1, 1.45, 1.25, [0, Math.PI / 2], () => { m.tube(0, 0, 0, 1, 1, 0.16, C.steel, 20); m.tube(0, 0.16, 0, 0.74, 0.74, 0.1, C.stone, 20); m.tube(0, 0.26, 0, 0.18, 0.18, 0.16, C.gold, 8); });
    times(3, (i) => m.at(0.1, 1.45, 1.6, [0, 0, (i * Math.PI) / 3], () => m.box(0, -0.05, 0, 1.1, 0.1, 0.1, C.gold)));
  });
  times(4, (i) => { m.box(0.4 + i * 0.72, 0, 4, 0.72, 0.45 * (i + 1), 1.5, i === 3 ? G.green : C.white); m.box(0.4 + i * 0.72, 0.45 * (i + 1), 4, 0.72, 0.06, 1.5, C.blue); }); // the retry ladder
  robot(m, -2.4, 4.1, 0.15, C.orange);
  m.at(-1.2, 0, 4.4, 0.2, () => { m.box(0, 0.35, 0, 0.9, 0.5, 0.7, C.sky); m.box(0, 0.5, 0.36, 0.3, 0.26, 0.04, C.gold, 0.6); [-0.3, 0.3].forEach((x) => m.ball(x, 0.16, 0.3, 0.14, C.navy)); m.bar([-0.45, 0.85, 0], [-0.75, 1.1, 0], 0.07, C.navy); });
}

/** Entity resolution: records pour in, get compared, and leave as matched pairs. */
function matcher(m) {
  platform(m, C.sky);
  const tones = [C.orange, C.gold, C.blue, C.coral, G.green, C.white];
  m.at(-4, 0, -1.9, 0, () => { // the hopper
    [-1, 1].forEach((a) => [-1, 1].forEach((b) => m.bar([a * 1.2, 0, b * 1.2], [a, 2.4, b], 0.16, C.steel)));
    m.tube(0, 1.5, 0, 0.45, 1.9, 2.1, C.blue, 14); m.tube(0, 0.9, 0, 0.45, 0.45, 0.6, C.navy, 12); m.tube(0, 3.6, 0, 2, 2, 0.16, C.white, 14);
    times(26, (i) => { const a = i * 2.4; const r = 1.55 * Math.sqrt((i + 0.5) / 26); m.at(Math.cos(a) * r, 3.72 + (1.6 - r) * 0.55, Math.sin(a) * r, [a, 0.3 * Math.sin(i), 0.4 * Math.cos(i)], () => m.box(0, 0, 0, 0.46, 0.46, 0.46, tones[i % 6])); });
  });
  m.box(0.4, 0, 0.85, 11, 0.4, 1.7, C.steel); m.box(0.4, 0.4, 0.85, 11, 0.05, 1.45, C.navy); times(12, (i) => m.box(-4.9 + i * 0.95, 0.1, 1.71, 0.14, 0.16, 0.04, C.lamp, 1));
  m.at(0.2, 0, -2.6, 0, () => [[3.2, C.blue], [2.6, C.white], [2, C.orange]].forEach(([w, c], i) => { // three stages
    m.box(0, i * 1.45, 0, w, 1.25, 2.2 - i * 0.35, c); m.box(0, i * 1.45 + 1.25, 0, w + 0.2, 0.2, 2.4 - i * 0.35, C.navy);
    times(4 - i, (k) => m.box((k - (3 - i) / 2) * 0.62, i * 1.45 + 0.4, 1.11 - i * 0.175, 0.38, 0.5, 0.05, C.lamp, 1));
  }));
  m.at(4.1, 0, -2, 0, () => { // the transformer's layers
    m.box(0, 0, 0, 2.3, 0.3, 2.3, C.navy); times(9, (i) => m.box(0, 0.42 + i * 0.4, 0, 1.9, 0.2, 1.9, i % 2 ? C.white : C.sky, i % 2 ? 0 : 0.9));
    [-0.8, 0.8].forEach((x) => [-0.8, 0.8].forEach((z) => m.box(x, 0.3, z, 0.12, 3.8, 0.12, C.gold)));
  });
  m.at(-2.6, 0, 4, 0.12, () => { // one tile per feature, all 98
    m.box(0, 0, -0.2, 3.9, 0.3, 0.9, C.navy);
    m.at(0, 0.3, 0, [0, -0.3], () => { m.box(0, 0, -0.1, 3.8, 1.95, 0.14, C.white); times(98, (i) => m.box(-1.69 + (i % 14) * 0.26, 0.15 + Math.floor(i / 14) * 0.25, 0, 0.17, 0.17, 0.1, tones[(i * 7 + Math.floor(i / 14)) % 5], 0.6)); });
  });
  m.at(3.7, 0, 3.6, -0.15, () => { // the clock; its hands are animated
    m.box(0, 0, 0, 1, 0.2, 0.8, C.navy); m.box(0, 0.2, 0, 0.2, 0.7, 0.2, C.navy);
    m.at(0, 1.85, 0, [0, Math.PI / 2], () => { m.tube(0, -0.12, 0, 1.15, 1.15, 0.24, C.orange, 24); m.tube(0, 0.1, 0, 0.98, 0.98, 0.06, C.white, 24, 0.6); });
    times(12, (i) => { const a = (i / 12) * Math.PI * 2; m.box(Math.sin(a) * 0.82, 1.8 + Math.cos(a) * 0.82, 0.18, 0.09, 0.1, 0.03, C.navy); });
  });
}

/** Synthetic-Bull: a bronze bull, a live order book, price candles, trading bots. */
function exchange(m) {
  platform(m, C.orange);
  m.at(-3.3, 0, -1.7, 0.5, () => {
    const b = C.bronze; const y = 2.5;
    m.box(0, 0, 0, 4, 0.9, 2.3, C.navy); m.box(0, 0.9, 0, 4.2, 0.16, 2.5, C.gold);
    m.at(-0.1, y, 0, [0, 0, Math.PI / 2], () => m.tube(0, -1.1, 0, 0.98, 0.78, 2.4, b, 12)); m.ball(0.95, y + 0.14, 0, 1.06, b); m.ball(-1.25, y - 0.06, 0, 0.82, b);
    [[0.95, 0.5], [0.95, -0.5], [-1.15, 0.45], [-1.15, -0.45]].forEach(([x, z], i) => { m.tube(x, 1.35, z, 0.17, 0.3, 0.95, b, 8); m.box(x, 1.06, z, 0.38, 0.32, 0.36, C.navy); if (i < 2) m.ball(x, 2.2, z, 0.42, b); });
    m.at(1.95, y + 0.02, 0, [0, 0, -0.5], () => { // head, lowered to charge
      m.box(0.15, -0.4, 0, 1, 0.8, 0.78, b); m.box(0.75, -0.36, 0, 0.45, 0.52, 0.56, G.hide);
      [-1, 1].forEach((s) => { m.ball(0.35, 0.18, s * 0.4, 0.07, C.white, { glow: 1 }); m.bar([-0.05, 0.3, s * 0.36], [0.05, 0.55, s * 0.95], 0.2, C.cream); m.bar([0.05, 0.55, s * 0.95], [0.42, 1.05, s * 1.02], 0.13, C.cream); m.box(-0.2, 0.05, s * 0.56, 0.16, 0.2, 0.34, b); });
    });
    m.bar([-1.95, y + 0.3, 0], [-2.5, y + 0.8, 0.1], 0.12, b); m.bar([-2.5, y + 0.8, 0.1], [-2.35, y + 1.35, 0.15], 0.1, b); m.ball(-2.3, y + 1.45, 0.16, 0.2, G.hide);
  });
  m.at(3, 0, -3, -0.18, () => { m.box(0, 0, 0, 5.2, 0.35, 1, C.steel); m.box(0, 0.35, 0, 5, 4.9, 0.3, C.navy); m.box(0, 2.68, 0.17, 4.7, 0.06, 0.04, C.white, 1); });
  m.at(1.9, 0, 0.9, 0, () => {
    m.box(0, 0, 0, 6.4, 0.2, 1.1, C.blue);
    [[1, 0, 0.6], [1, 0.35, 0.7], [0, 0.5, 0.45], [1, 0.45, 0.8], [0, 0.8, 0.5], [1, 0.7, 0.85], [1, 1.1, 0.8], [0, 1.35, 0.45], [1, 1.3, 1.1]].forEach(([up, y, h], i) => {
      const c = up ? G.green : G.red; const x = -2.8 + i * 0.7;
      m.box(x, y + 0.5, 0, 0.4, h, 0.4, c, 0.5); m.box(x, y + 0.22, 0, 0.07, h + 0.56, 0.07, c, 0.5);
    });
  });
  robot(m, -3.6, 3.2, 0.35, C.blue); robot(m, -1.9, 4.2, 0.1, C.orange);
  m.at(-2.5, 0, 5, 0.25, () => { m.box(0, 0.5, 0, 2.6, 0.1, 0.7, C.white); [-1.15, 1.15].forEach((x) => m.box(x, 0, 0, 0.1, 0.5, 0.6, C.steel)); [-0.6, 0.6].forEach((x) => m.box(x, 0.6, 0.1, 0.7, 0.4, 0.06, C.navy)); });
  m.at(3.2, 0, 4, -0.25, () => { // the dashboard
    m.box(0, 0, 0, 1.5, 0.14, 0.8, C.navy); m.box(0, 0.14, 0, 0.22, 0.6, 0.2, C.navy); m.box(0, 0.7, 0, 3.1, 1.95, 0.16, C.navy); m.box(0, 0.8, 0.1, 2.9, 1.75, 0.02, '#12204A', 0.7);
    const line = [0, 0.2, 0.15, 0.45, 0.4, 0.7, 0.6, 0.95, 0.9, 1.2];
    times(9, (i) => m.bar([-1.3 + i * 0.29, 1.15 + line[i], 0.15], [-1.01 + i * 0.29, 1.15 + line[i + 1], 0.15], 0.07, G.green, 1)); times(10, (i) => m.box(-1.25 + i * 0.28, 0.86, 0.13, 0.16, 0.1 + ((i * 7) % 5) * 0.05, 0.02, C.sky, 1));
  });
}

/** Quant framework: a trinomial price tree, a risk surface, the hedge on a balance, a calibration target. */
const STEPS = 5;
const node = (s, j) => [-5.4 + s * 1.28, 3.35 + j * 0.56, -2.4];
function quant(m) {
  platform(m, C.gold);
  m.box(-2.2, 0, -2.4, 7.4, 0.3, 0.9, C.navy); m.box(-5.4, 0.3, -2.75, 0.14, 3, 0.14, C.steel); m.box(1, 0.3, -2.75, 0.14, 6, 0.14, C.steel);
  times(STEPS + 1, (s) => {
    for (let j = -s; j <= s; j += 1) { m.ball(...node(s, j), 0.17, s === STEPS ? C.gold : C.white, { glow: 0.8 }); if (s < STEPS) [-1, 0, 1].forEach((d) => m.bar(node(s, j), node(s + 1, j + d), 0.05, C.sky, 0.6)); }
  });
  m.at(2.6, 0, 2.3, -0.12, () => { // 8 nodes by 16 vols
    m.box(0, 0, 0, 5.5, 0.25, 2.95, C.navy);
    times(128, (i) => {
      const x = i % 16; const z = Math.floor(i / 16); const h = 0.25 + ((x - 8.5) / 8) ** 2 * 1.1 + (7 - z) * 0.09 + Math.sin(x * 0.7 + z) * 0.08;
      const [, c] = [[1.25, C.orange], [0.95, C.coral], [0.65, C.gold], [0.45, C.sky], [0, C.blue]].find(([min]) => h > min);
      m.box(-2.48 + x * 0.33, 0.25, -1.17 + z * 0.335, 0.27, h, 0.27, c, 0.35);
    });
  });
  m.at(-3.2, 0, 2.9, 0, () => { m.tube(0, 0, 0, 1, 0.8, 0.25, C.navy, 16); m.tube(0, 0.25, 0, 0.12, 0.09, 2.5, C.gold, 8); m.ball(0, 2.85, 0, 0.2, C.gold); });
  m.at(4.6, 0, -2.2, -0.25, () => {
    [-0.7, 0.7].forEach((x) => m.bar([x, 0, 0.1], [0, 2.4, -0.2], 0.14, C.wood));
    m.at(0, 2.1, 0, [0, Math.PI / 2], () => [[1.5, C.white], [1.15, C.blue], [0.8, C.white], [0.45, C.orange]].forEach(([r, c], i) => m.tube(0, i * 0.05, 0, r, r, 0.08, c, 24, 0.3)));
    m.bar([0, 2.1, 0.15], [0.5, 2.45, 1.4], 0.08, C.navy); m.bar([0.4, 2.38, 1.15], [0.56, 2.5, 1.55], 0.24, G.red);
  });
}

/** Where each label is pinned: [x, y, z, how far the label floats above, in px]. */
const pins = {
  paypilot: { gate: [0.2, 3.8, -0.2, 44], vault: [4.7, 3.1, -0.5, 26], steps: [2.2, 0.9, 4.8, -34], robot: [-3, 0.2, 4.4, -58] },
  'entity-resolution': { hopper: [-4, 4.7, -1.9, 20], stack: [0.2, 4.4, -2.6, 62], brain: [4.1, 4.1, -2, 22], panel: [-2.6, 0.5, 4.5, -40], clock: [3.7, 0.5, 4, -40] },
  'synthetic-bull': { bull: [-3.1, 4, -1.8, 40], book: [3, 5.3, -3, 26], candles: [0, 0.2, 1.5, -22], bots: [-2.5, 0.3, 5.4, -34], screen: [3.4, 0.7, 4.2, -38] },
  'gs-quant': { tree: [-1.2, 6.2, -2.4, 20], target: [4.6, 3.7, -2.2, 26], surface: [2.6, 0.2, 3.8, -40], scales: [-3.2, 0.2, 3.9, -34] },
};

export const machines = {
  radius: 15,
  pins,
  frame: C.steel,
  sky: [[0.071, 0.192, 0.561], [0.137, 0.314, 0.812]], // the blues of the home hero: #12318F to #2350CF
  dim: { day: 0.08, night: 0.45 },
  places: [
    { draw: checkout, turn: -0.72, y: 0, top: 5.6 },
    { draw: matcher, turn: 0.72, y: 2, top: 6.2 },
    { draw: exchange, turn: 2.16, y: 6.5, top: 6.8 },
    { draw: quant, turn: 3.6, y: 10, top: 7.2 },
  ],
  stand(m) { platform(m, C.sky, 3.4); },
  moving(make) {
    const coin = make((m) => m.at(0, 0, 0, [0, Math.PI / 2], () => { m.tube(0, -0.06, 0, 0.3, 0.3, 0.12, C.gold, 14, 0.5); m.tube(0, -0.08, 0, 0.18, 0.18, 0.16, C.lamp, 10, 0.5); }));
    const cubes = [C.orange, C.blue, C.gold, G.green].map((c) => make((m) => m.box(0, 0, 0, 0.5, 0.5, 0.5, c, 0.3)));
    const link = make((m) => m.box(0, 0.1, 0, 0.14, 0.14, 0.5, C.white, 1));
    const hand = make((m) => m.box(0, 0, 0, 0.09, 1, 0.04, C.navy));
    const orders = [G.red, G.green].map((c) => make((m) => m.box(0.5, -0.5, 0, 1, 1, 1, c, 0.8)));
    const runner = make((m) => m.ball(0, 0, 0, 0.3, C.orange, { glow: 1 }));
    const beam = make((m) => m.bar([-1.5, 0, 0], [1.5, 0, 0], 0.12, C.gold));
    const pan = make((m) => { [-0.5, 0.5].forEach((x) => m.bar([0, 0, 0], [x, -1.1, 0], 0.03, C.white)); m.tube(0, -1.22, 0, 0.35, 0.62, 0.16, C.gold, 14); });
    const etfs = make((m) => times(5, (i) => m.box(-0.28 + (i % 3) * 0.28 + (i > 2 ? 0.14 : 0), -1.06 + (i > 2 ? 0.26 : 0), 0, 0.25, 0.25, 0.25, C.blue, 0.3)));
    const proxies = make((m) => times(22, (i) => m.box(-0.36 + (i % 6) * 0.145, -1.06 + Math.floor(i / 12) * 0.13, Math.floor((i % 12) / 6) * 0.15 - 0.08, 0.12, 0.12, 0.12, C.orange, 0.3)));
    const step = (seed) => Math.round(Math.sin(seed * 12.9898) * 1.49); // -1, 0 or 1, the same every time

    return ({ on, wave, time }) => {
      const items = [];
      LANES.forEach((z, i) => times(2, (n) => { // five lanes, one gate
        const k = (time * 0.11 + i * 0.2 + n * 0.5) % 1; const joined = k > 0.45;
        const x = joined ? lerp(-1.7, 3.5, (k - 0.45) / 0.55) : lerp(-4.5, -1.7, k / 0.45);
        const side = joined ? lerp(merge(z), -0.2, Math.min(1, (k - 0.45) * 8)) : lerp(z, merge(z), k / 0.45);
        items.push({ mesh: coin, place: on(0, x, 0.68, side, time * 2 + i) });
      }));
      times(5, (i) => { // two records travel apart, then leave as one match
        const k = (time * 0.07 + i / 5) % 1; const x = lerp(-4.6, 5.4, k); const gap = lerp(0.46, 0.27, Math.min(1, Math.max(0, (k - 0.45) * 6)));
        items.push({ mesh: cubes[i % 4], place: on(1, x, 0.45, 0.85 - gap) }, { mesh: cubes[k > 0.55 ? i % 4 : (i + 1) % 4], place: on(1, x, 0.45, 0.85 + gap) });
        if (k > 0.6) items.push({ mesh: link, place: on(1, x, 0.95, 0.85) });
      });
      [[time * 1.6, 0.78, 1], [time * 0.134, 0.52, 1.6]].forEach(([a, len, w]) => items.push({ mesh: hand, place: stretch(on(1, 3.67, 1.85, 3.79, -0.15, 0, -a), 0, 0, 0, w, len, 1) }));
      times(8, (i) => orders.forEach((mesh, s) => { // the order book: asks above, bids below
        const w = 0.8 + (Math.sin(time * (1.1 + i * 0.23) + i * 2.1 + s * 3) * 0.5 + 0.5) * 2.6 + i * 0.12;
        items.push({ mesh, place: stretch(on(2, 3, 0, -3, -0.18), -2.25, s ? 2.5 - i * 0.27 : 2.9 + i * 0.27, 0.2, w, 0.19, 0.08) });
      }));
      const round = Math.floor(time / 4); const t = Math.min(0.999, ((time % 4) / 4) * 1.25) * STEPS; const s = Math.floor(t); // one price path
      let j = 0; times(s, (n) => { j += step(round * 7 + n); });
      const [p, q] = [node(s, j), node(s + 1, j + step(round * 7 + s))];
      items.push({ mesh: runner, place: on(3, ...p.map((v, n) => lerp(v, q[n], t - s))) });
      const tip = wave(0.9) * 0.14; items.push({ mesh: beam, place: on(3, -3.2, 2.75, 2.9, 0, 0, tip) });
      [[-1, etfs], [1, proxies]].forEach(([side, load]) => {
        const place = on(3, -3.2 + side * 1.5 * Math.cos(tip), 2.75 + side * 1.5 * Math.sin(tip), 2.9);
        items.push({ mesh: pan, place }, { mesh: load, place });
      });
      return items;
    };
  },
};
