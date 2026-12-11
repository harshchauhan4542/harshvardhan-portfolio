import { pose } from './solid';
import { C, ground, person, times, tree } from './world';

/** The Experience page's world: one floating island per chapter. */

/* ---------- the islands; local +z faces the camera ---------- */

/** IIT Kharagpur: the main building, a runway, a trophy, a graduation cap. */
function campus(m) {
  ground(m, 3, C.grass);
  m.at(-0.4, 0, -2.2, 0, () => {
    m.box(0, 0, 0, 8.4, 0.3, 3, C.stone);
    [-1, 1].forEach((s) => {
      m.box(s * 2.5, 0.3, 0, 3.2, 2.1, 2, C.cream); m.box(s * 2.5, 2.4, 0, 3.4, 0.18, 2.2, C.orange);
      times(5, (i) => [0.65, 1.55].forEach((y) => m.box(s * (1.3 + i * 0.6), y, 1.01, 0.32, 0.5, 0.06, i % 2 ? C.lamp : C.sky, 1)));
    });
    m.box(0, 0.3, 0.1, 1.8, 5.4, 2.3, C.white); m.box(0, 5.7, 0.1, 2.1, 0.22, 2.6, C.orange); m.box(0, 5.92, 0.1, 1.1, 0.7, 1.1, C.white); m.tube(0, 6.62, 0.1, 0.05, 0.03, 1.3, C.steel, 5);
    [-0.5, 0, 0.5].forEach((x) => m.box(x, 1.7, 1.27, 0.22, 3.6, 0.06, C.blue, 1));
    m.box(0, 0.3, 1.3, 0.8, 1, 0.1, C.navy); times(3, (i) => m.box(0, 0, 1.6 + i * 0.22, 2.4, 0.3 - i * 0.1, 0.24, C.white));
  });
  m.at(0.2, 0.02, 3.6, 0.12, () => { m.box(0, 0, 0, 10.4, 0.05, 1.7, '#3D4F7D'); times(7, (i) => m.box(-4.2 + i * 1.4, 0.05, 0, 0.7, 0.02, 0.12, C.white, 1)); });
  m.at(-3.9, 0, 1.3, 0.3, () => {
    m.box(0, 0, 0, 1.2, 0.8, 1.2, C.white); m.box(0, 0.8, 0, 0.5, 0.12, 0.5, C.navy); m.tube(0, 0.92, 0, 0.08, 0.1, 0.35, C.gold, 8); m.tube(0, 1.25, 0, 0.16, 0.46, 0.75, C.gold, 10);
    [-1, 1].forEach((s) => m.bar([s * 0.4, 1.85, 0], [s * 0.66, 1.6, 0], 0.08, C.gold));
  });
  m.at(3.9, 0, 1, -0.3, () => {
    m.box(0, 0, 0, 1.5, 0.28, 1.1, C.blue); m.box(0.08, 0.28, 0, 1.4, 0.25, 1, C.coral); m.box(-0.05, 0.53, 0, 1.4, 0.25, 1, C.white);
    m.tube(0, 0.78, 0, 0.42, 0.42, 0.28, C.navy, 10); m.at(0, 1.06, 0, 0.7, () => m.box(0, 0, 0, 1.25, 0.09, 1.25, C.navy));
    m.bar([0, 1.17, 0], [0.75, 1.17, 0.2], 0.05, C.gold); m.bar([0.75, 1.17, 0.2], [0.75, 0.65, 0.2], 0.07, C.gold);
  });
  [[-5.7, -0.6, 1], [5.3, -1.9, 1.15], [5.5, 2.2, 0.7], [-5.2, 3.2, 0.7], [-4.6, -3.9, 1.1], [3.8, -4.4, 0.9]].forEach((t) => tree(m, ...t));
}

/** Past Perfect: second-hand stalls and shop, a server, a payment terminal, shrinking photos. */
function market(m) {
  ground(m, 5, C.sand);
  const stall = (x, z, ry, color, goods) => m.at(x, 0, z, ry, () => {
    m.box(0, 0, 0, 3, 0.95, 1.2, C.wood); m.box(0, 0.95, 0, 3.2, 0.1, 1.4, C.cream);
    [-1.45, 1.45].forEach((a) => [-0.55, 0.55].forEach((b) => m.box(a, 0, b, 0.1, 2.5, 0.1, C.white)));
    times(6, (i) => m.at(-1.4 + i * 0.56, 2.45, 0.1, [0, 0.3], () => m.box(0, 0, 0, 0.56, 0.1, 2, i % 2 ? C.white : color)));
    goods();
  });
  m.at(-0.3, 0, -3.3, 0, () => {
    m.box(0, 0, 0, 5, 3, 2.4, C.white); m.roof(0, 3, 0, 5.5, 1.5, 3, C.blue); m.box(0, 0, 1.22, 0.9, 1.7, 0.08, C.navy);
    [-1.6, 1.6].forEach((x) => { m.box(x, 0.75, 1.22, 1.3, 1.1, 0.08, C.lamp, 1); m.box(x, 0.6, 1.3, 1.5, 0.12, 0.3, C.wood); });
    m.box(0, 2.05, 1.26, 3, 0.6, 0.14, C.orange);
  });
  stall(-3.4, 0.5, 0.35, C.orange, () => { // radio, pot, lamp
    m.box(-0.8, 1.05, 0, 0.75, 0.5, 0.4, C.coral); m.box(-0.8, 1.15, 0.21, 0.5, 0.3, 0.03, C.cream); m.bar([-0.6, 1.55, 0], [-0.4, 2, 0], 0.04, C.navy);
    m.tube(0.2, 1.05, 0, 0.22, 0.16, 0.5, C.blue, 8); m.tube(0.95, 1.05, 0, 0.05, 0.05, 0.4, C.navy, 6); m.tube(0.95, 1.4, 0, 0.32, 0.16, 0.32, C.gold, 8, 1);
  });
  stall(0.3, 2.1, 0, C.blue, () => { // books, ball, camera
    m.box(-0.8, 1.05, 0, 0.6, 0.12, 0.45, C.orange); m.box(-0.8, 1.17, 0, 0.54, 0.12, 0.4, C.white); m.box(-0.8, 1.29, 0, 0.6, 0.12, 0.45, C.leaf);
    m.ball(0.1, 1.33, 0, 0.28, C.sky); m.box(0.9, 1.05, 0, 0.7, 0.45, 0.4, C.navy); m.at(0.9, 1.28, 0.18, [0, Math.PI / 2], () => m.tube(0, 0, 0, 0.16, 0.16, 0.16, C.steel));
  });
  m.at(4.1, 0, -1.7, -0.35, () => {
    m.box(0, 0, 0, 1.6, 4, 1.3, C.navy);
    times(7, (i) => { m.box(-0.1, 0.35 + i * 0.5, 0.66, 1.15, 0.3, 0.05, '#4A63A6'); m.box(0.62, 0.42 + i * 0.5, 0.68, 0.14, 0.14, 0.06, i % 3 === 1 ? C.orange : '#7DFFB0', 1); });
  });
  m.at(4.3, 0.2, 2, [-0.45, -0.35], () => {
    m.box(0, 0, 0, 1.2, 1.9, 0.4, C.white); m.box(0, 1.1, 0.2, 0.9, 0.6, 0.05, C.sky, 1);
    times(9, (i) => m.box(-0.28 + (i % 3) * 0.28, 0.2 + Math.floor(i / 3) * 0.27, 0.2, 0.18, 0.16, 0.06, i === 2 ? C.leaf : C.rock));
  });
  m.at(-2.1, 0, 4.6, 0.15, () => times(4, (i) => {
    const s = [1.25, 0.9, 0.62, 0.4][i]; const x = [-1.35, 0.05, 1.05, 1.75][i];
    m.box(x, 0, 0, s, s * 0.95, 0.14, C.white); m.box(x, s * 0.1, 0.08, s * 0.82, s * 0.75, 0.03, C.sky); m.box(x - s * 0.1, s * 0.1, 0.1, s * 0.5, s * 0.3, 0.02, C.leaf); m.ball(x + s * 0.2, s * 0.65, 0.1, s * 0.1, C.gold);
  }));
  [[-5.6, -1.9, 1.1], [-4.6, -3.7, 0.9], [2.9, -4.9, 1], [5.9, 0.3, 0.7]].forEach((t) => tree(m, ...t));
}

/** Climitra: fields of six biomass types, a steel plant, the dashboard. */
function fields(m) {
  ground(m, 8, C.grass);
  m.at(-2.2, 0, 1.6, 0.12, () => ['#F3C64B', '#7CC46B', '#D9854A', '#B7DA6C', '#E9A73C', '#4FAE7C'].forEach((color, i) => {
    const x = -2 + (i % 3) * 2.05; const z = -1.05 + Math.floor(i / 3) * 2.1;
    m.box(x, 0, z, 1.9, 0.12, 1.95, '#B98555');
    times(5, (k) => {
      if (i % 2) m.box(x, 0.12, z - 0.76 + k * 0.38, 1.7, 0.2 + (i % 3) * 0.12, 0.2, color);
      else times(6, (j) => m.tube(x - 0.75 + j * 0.3, 0.12, z - 0.76 + k * 0.38, 0.12, 0, 0.42, color, 5));
    });
  }));
  m.at(1.6, 0, -3.3, -0.1, () => {
    m.box(0, 0, 0, 4, 1.7, 2.2, C.stone);
    times(4, (i) => m.at(-1.5 + i, 1.7, 0, Math.PI / 2, () => m.roof(0, 0, 0, 2.2, 0.65, 0.98, i % 2 ? C.orange : C.coral)));
    times(5, (i) => m.box(-1.6 + i * 0.8, 0.6, 1.11, 0.5, 0.5, 0.05, C.lamp, 1));
    [[2.7, -0.2, 4.6], [3.6, 0.2, 3.8]].forEach(([x, z, h]) => { m.tube(x, 0, z, 0.42, 0.28, h, C.white, 10); m.tube(x, h - 1, z, 0.35, 0.33, 0.45, C.orange, 10); });
    m.tube(-3.2, 0, 0, 1.05, 0.62, 1.3, C.white, 14); m.tube(-3.2, 1.3, 0, 0.62, 0.78, 0.9, C.white, 14); m.bar([2, 1.1, 0], [2.7, 1.1, 0], 0.25, C.steel);
  });
  m.at(4, 0, 2, -0.4, () => {
    m.box(0, 0, 0, 1.5, 0.15, 0.8, C.navy); m.box(0, 0.15, 0, 0.24, 0.6, 0.2, C.navy); m.box(0, 0.7, 0, 3, 2, 0.16, C.navy); m.box(0, 0.8, 0.09, 2.8, 1.8, 0.03, '#EAF2FF', 0.8);
    [0.5, 0.9, 0.7, 1.25].forEach((h, i) => m.box(0.3 + i * 0.28, 0.95, 0.12, 0.18, h, 0.03, i === 3 ? C.orange : C.blue, 0.8));
    [[-1, 1.2], [-0.7, 1.7], [-0.45, 1.35], [-0.9, 2.1], [-0.3, 2], [-0.65, 1.05]].forEach(([x, y], i) => m.box(x, y, 0.12, 0.14, 0.14, 0.03, i % 2 ? C.orange : C.leaf, 0.8));
  });
  [[-5.8, -0.9, 0.9], [-5, -2.6, 1.1], [-4.2, -4.2, 0.9], [5.9, -0.6, 0.8], [0.9, 5.4, 0.7]].forEach((t) => tree(m, ...t, true));
}

/** Leadership: the billboard and its medal, a stage, a mentor circle, a launch booth. */
function commons(m) {
  ground(m, 11, C.grass);
  m.at(-2.7, 0, -3, 0.2, () => {
    [-1.5, 1.5].forEach((x) => m.box(x, 0, -0.1, 0.18, 2.4, 0.18, C.steel)); m.box(0, 1.9, 0, 4.4, 2.7, 0.22, C.navy); m.box(0, 2.02, 0.12, 4.15, 2.45, 0.04, C.orange, 0.7);
    m.at(1.05, 3.4, 0.14, [0, Math.PI / 2], () => m.tube(0, 0, 0, 0.62, 0.62, 0.06, C.gold, 18, 0.7));
    m.box(-0.9, 3.5, 0.16, 1.7, 0.3, 0.04, C.white, 0.7); m.box(-1.1, 3, 0.16, 1.3, 0.3, 0.04, C.white, 0.7); m.box(0, 2.02, 0.16, 4.15, 0.55, 0.05, C.blue, 0.7);
  });
  m.at(-0.1, 0, -1.6, 0.1, () => { // medal on a stand
    m.tube(0, 0, 0, 0.35, 0.3, 0.6, C.white, 8); m.bar([-0.28, 2, 0], [0, 1.3, 0], 0.14, C.blue); m.bar([0.28, 2, 0], [0, 1.3, 0], 0.14, C.white);
    m.at(0, 1.02, 0, [0, Math.PI / 2], () => { m.tube(0, -0.07, 0, 0.44, 0.44, 0.14, C.bronze, 14); m.tube(0, 0.07, 0, 0.27, 0.27, 0.05, C.gold, 14); });
  });
  m.at(3.3, 0, -2.7, -0.25, () => {
    m.box(0, 0, 0, 4.4, 0.5, 2.4, C.white); m.box(0, 0.5, -1.05, 4.2, 2.6, 0.14, C.blue); [-2.1, 2.1].forEach((x) => m.box(x, 0.5, 1, 0.12, 3, 0.12, C.steel)); m.box(0, 3.4, 0, 4.5, 0.16, 2.3, C.navy);
    times(8, (i) => m.ball(-1.95 + i * 0.56, 3.28 - Math.sin((i / 7) * Math.PI) * 0.3, 1.1, 0.1, C.lamp, { glow: 1 }));
    m.box(0, 0.5, 0.2, 0.5, 0.85, 0.4, C.orange); m.box(0, 1.95, -0.96, 2.6, 0.5, 0.04, C.white, 0.7); [-1.2, 1.2].forEach((x) => m.at(x, 0.5, -0.1, 0, () => person(m, 0, 0, C.coral)));
  });
  m.at(-1.6, 0, 2.5, 0, () => {
    m.tube(0, 0, 0, 2, 2, 0.06, C.sand, 20);
    m.at(0, 0.06, 0, 0, () => { person(m, 0, -0.8, C.orange, 1.5); [[-1.3, 0.1], [-0.5, 0.95], [0.5, 0.95], [1.3, 0.1]].forEach(([x, z]) => person(m, x, z, C.blue, 0.95)); });
  });
  m.at(3.7, 0, 2.1, -0.3, () => {
    m.box(0, 0, 0, 2.5, 1, 1, C.white); m.box(0, 0.25, 0.51, 2.1, 0.45, 0.04, C.orange); [-1.15, 1.15].forEach((x) => m.box(x, 1, 0, 0.1, 1.3, 0.1, C.navy));
    times(5, (i) => m.box(-1.04 + i * 0.52, 2.25, 0, 0.52, 0.14, 1.5, i % 2 ? C.white : C.orange));
    [[-1.3, 3.4, C.gold], [-0.95, 3.8, C.coral], [-1.6, 3.9, C.sky]].forEach(([x, y, c]) => { m.bar([-1.15, 2.2, 0], [x, y, 0], 0.025, C.white); m.ball(x, y + 0.25, 0, 0.32, c, { squash: 1.15 }); });
    person(m, 0.3, -0.8, C.navy, 1.4);
  });
  [[-5.8, -0.4, 1], [-5.3, 2.4, 0.8], [0.8, -4.9, 1.1], [1.1, 5.3, 0.7], [6, 0.1, 0.8]].forEach((t) => tree(m, ...t));
}

/** Windflow.ai: this chapter is still to come, so its tower is going up. */
function site(m) {
  ground(m, 14, '#B9D6F6');
  m.at(-0.8, 0, -0.9, 0.2, () => {
    m.box(0, 0, 0, 4.6, 0.25, 3.8, C.stone);
    times(3, (f) => {
      const y = f * 1.25;
      m.box(0, 0.25 + y, 0, 3.6, 1.1, 2.8, C.white); m.box(0, 1.35 + y, 0, 3.8, 0.15, 3, C.blue);
      times(5, (i) => m.box(-1.36 + i * 0.68, 0.5 + y, 1.41, 0.48, 0.6, 0.05, (i + f) % 3 ? C.sky : C.lamp, 1)); times(3, (i) => m.box(1.81, 0.5 + y, -0.8 + i * 0.8, 0.05, 0.6, 0.5, C.sky, 1));
    });
    times(2, (f) => {
      const y = 4 + f * 1.25;
      [-1.7, 0, 1.7].forEach((x) => [-1.3, 1.3].forEach((z) => m.box(x, y, z, 0.13, 1.25, 0.13, C.orange)));
      [-1.3, 1.3].forEach((z) => m.box(0, y + 1.16, z, 3.5, 0.12, 0.12, C.orange)); [-1.7, 1.7].forEach((x) => m.box(x, y + 1.16, 0, 0.12, 0.12, 2.6, C.orange));
    });
    m.box(-0.8, 5.28, 0, 1.8, 0.08, 2.6, C.stone);
  });
  m.at(3.6, 0, -2, 0, () => {
    m.box(0, 0, 0, 1.3, 0.4, 1.3, C.stone); [-0.28, 0.28].forEach((x) => [-0.28, 0.28].forEach((z) => m.box(x, 0.4, z, 0.1, 7.4, 0.1, C.gold)));
    times(10, (i) => { const y = 0.5 + i * 0.73; const s = i % 2 ? 1 : -1; m.bar([-0.28 * s, y, 0.28], [0.28 * s, y + 0.7, 0.28], 0.06, C.gold); m.bar([0.28, y, -0.28 * s], [0.28, y + 0.7, 0.28 * s], 0.06, C.gold); });
  });
  times(3, (i) => m.box(3.6 + (i % 2) * 0.2, i * 0.32, 2.3, 2, 0.32, 0.9, i % 2 ? C.coral : C.wood)); times(4, (i) => m.tube(-4.2 + i * 1.5, 0, 4.1 + Math.sin(i) * 0.3, 0.24, 0.05, 0.62, C.orange, 8));
  m.tube(-4.8, 0, 1.2, 0.07, 0.05, 3.6, C.white, 6); person(m, 0.9, 3, C.navy, 1.3); m.ball(0.9, 1.4, 3, 0.2, C.gold, { squash: 0.7 });
  [[-5.4, -2.2, 1], [-3.9, -4.2, 1.1], [5.7, 0.4, 0.8], [1.2, -5, 0.9]].forEach((t) => tree(m, ...t, true));
}

/** Where each label is pinned, in its island's own space: [x, y, z, how far the label floats above, in px]. */
const pins = {
  'iit-kharagpur': { tower: [-0.4, 7.9, -2.1, 14], trophy: [-3.9, 2.2, 1.3, 40], cap: [3.9, 1.5, 1, 46], runway: [1, 0.2, 3.7, -74] },
  'past-perfect': { shop: [-0.3, 4.6, -3.3, 62], tag: [-3.4, 3.4, 0.5, 34], server: [4.1, 4.1, -1.7, 26], terminal: [4.5, 1.9, 1.6, -84], photos: [-2.1, 0.4, 4.7, -62] },
  climitra: { satellite: [-2.1, 7.9, 1.2, 22], plant: [4.2, 5, -3.5, 24], screen: [4, 0.9, 2, -84], crops: [-2.4, 0.3, 3.6, -64] },
  leadership: { billboard: [-2.7, 4.7, -3, 58], stage: [3.3, 3.7, -2.7, 20], circle: [-1.6, 0.3, 3.6, -62], booth: [4, 0.4, 2.8, -72] },
  windflow: { tower: [-0.8, 6.7, -0.9, 56], sock: [-4.8, 3.7, 1.2, 26] },
};
export const islands = {
  radius: 16,
  pins,
  frame: C.wood,
  sky: [[0.071, 0.192, 0.561], [0.137, 0.314, 0.812]], // the blues of the home hero: #12318F to #2350CF
  dim: { day: 0, night: 0.7 },
  places: [
    { draw: campus, turn: -0.75, y: 0, top: 8.6 },
    { draw: market, turn: 0.45, y: 1.6, top: 6.6 },
    { draw: fields, turn: 1.65, y: 4.6, top: 6.6 },
    { draw: commons, turn: 2.85, y: 8.2, top: 6.6 },
    { draw: site, turn: 4.05, y: 12, top: 6.6 },
  ],
  stand(m) { ground(m, 21, C.grass, 3.4); tree(m, 2.9, -0.5, 0.7); tree(m, -2.8, -0.9, 0.9); },
  moving(make) {
    const puff = make((m) => [[0, 0, 1.5], [1.6, -0.1, 1.1], [-1.7, -0.15, 1.2], [0.7, 0.5, 1.1]].forEach(([x, y, r]) => m.ball(x, y, 0, r, C.white, { squash: 0.62, rough: 0.04 })));
    const smoke = make((m) => m.ball(0, 0, 0, 0.5, C.white, { rough: 0.08 }));
    const pin = make((m) => { m.tube(0, 0, 0, 0, 0.3, 0.65, C.orange, 8); m.ball(0, 0.75, 0, 0.36, C.orange, { glow: 0.6 }); m.ball(0, 0.78, 0.27, 0.16, C.white, { glow: 0.6 }); });
    const tag = make((m) => { m.box(0, -0.8, 0, 0.75, 0.85, 0.1, C.gold, 0.4); m.roof(0, 0.05, 0, 0.75, 0.3, 0.1, C.gold); m.box(0, -0.3, 0.06, 0.45, 0.1, 0.03, C.navy); m.box(0, -0.55, 0.06, 0.3, 0.1, 0.03, C.navy); });
    const card = make((m) => { m.box(0, 0, 0, 1.15, 0.72, 0.06, C.orange); m.box(0, 0.45, 0.035, 1.15, 0.14, 0.02, C.navy); m.box(-0.3, 0.14, 0.035, 0.26, 0.18, 0.02, C.gold); });
    const sat = make((m) => { m.box(0, 0, 0, 0.8, 0.8, 0.8, C.gold); m.tube(0, -0.35, 0, 0.36, 0.16, 0.35, C.white, 10); [-1, 1].forEach((s) => { m.bar([s * 0.4, 0.4, 0], [s * 0.8, 0.4, 0], 0.1, C.steel); times(3, (i) => m.box(s * (1.1 + i * 0.62), 0.36, 0, 0.56, 0.07, 1.1, C.blue, 0.3)); }); });
    const beam = make((m) => m.tube(0, -6.4, 0, 1.5, 0.12, 6.4, '#FFE9A8', 24, 1));
    const jib = make((m) => {
      m.box(1.6, 0, 0, 6.6, 0.24, 0.3, C.gold); m.box(-1.5, -0.4, 0, 0.8, 0.7, 0.6, C.steel); m.box(0, -0.2, 0, 0.8, 0.7, 0.8, C.white); m.bar([0, 1.3, 0], [4.6, 0.2, 0], 0.05, C.gold); m.bar([0, 1.3, 0], [-1.5, 0.2, 0], 0.05, C.gold);
      m.box(0, 0.2, 0, 0.16, 1.1, 0.16, C.gold); m.bar([4.1, 0, 0], [4.1, -1.7, 0], 0.04, C.navy); m.box(4.1, -2.1, 0, 1.1, 0.4, 0.5, C.blue);
    });
    const sock = make((m) => times(4, (i) => m.at(0.3 + i * 0.5, 0, 0, [0, 0, -Math.PI / 2], () => m.tube(0, -0.25, 0, 0.36 - i * 0.05, 0.31 - i * 0.05, 0.5, i % 2 ? C.white : C.orange, 8))));
    const clouds = [[-3, -5, 4, 1.2], [4, 0, 2, 0.9], [2, -9, -3, 1.5], [-4, 4, -3, 1.1], [5, 9, -4, 1], [-2, 15, 1, 1.1], [3, 19, -6, 0.9]];
    return ({ on, wave, time }) => [
      ...clouds.map(([x, y, z, s], n) => ({ mesh: puff, place: pose(x + wave(0.1, n * 2) * 1.5, y, z, n, 0, 0, s) })),
      { mesh: tag, place: on(1, -4, 3.95 + wave(1.5) * 0.12, 0.8, wave(0.9) * 0.5) },
      { mesh: tag, place: on(1, -2.8, 3.75 + wave(1.5, 2) * 0.12, 0.5, wave(0.8, 2) * 0.5, 0, 0, 0.8) },
      { mesh: tag, place: on(1, 0.8, 3.8 + wave(1.5, 4) * 0.12, 2.1, wave(0.9, 3) * 0.5, 0, 0, 0.9) },
      { mesh: card, place: on(1, 4, 2 + Math.max(0, wave(1.6)) * 0.6, 2.35, -0.45, -0.35) },
      ...[[-4.2, 0.9], [-0.4, 2.2], [-2.3, 1.9], [0.6, -2.2]].map(([x, z], n) => ({ mesh: pin, place: on(2, x, (n === 3 ? 2.5 : 0.75) + Math.abs(wave(1.4, n * 1.3)) * 0.3, z) })),
      ...[0, 1, 2, 3, 4, 5].map((n) => { const k = (time * 0.16 + n / 6) % 1; const s = Math.sin(k * Math.PI) * 1.1; return { mesh: smoke, place: on(2, (n % 2 ? 5.2 : 4.3) + k * 1.1, (n % 2 ? 3.9 : 4.8) + k * 2.6, n % 2 ? -3.4 : -3.7, n, 0, 0, Math.max(0.01, s)) }; }),
      { mesh: sat, place: on(2, -2.1 + wave(0.5) * 0.5, 6.7, 1.2, 0.4, 0.12, wave(0.5) * 0.08) },
      { mesh: beam, alpha: 0.2, place: on(2, -2.1 + wave(0.5) * 0.5, 6.5, 1.2) },
      { mesh: jib, place: on(4, 3.6, 8, -2, 2.75 + wave(0.28) * 0.5) },
      { mesh: sock, place: on(4, -4.8, 3.4, 1.2, 0.35 + wave(1.1) * 0.22, 0, -0.12 + wave(1.7) * 0.07) },
    ];
  },
};
