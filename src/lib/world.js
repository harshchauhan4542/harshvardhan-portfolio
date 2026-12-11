import { apply, createRenderer, lens, look, model, mul, pose, seeded } from './solid';

/** A small 3D world: places to visit in a rising ring, a notice board at each, and a camera that flies between them. */
export const C = {
  white: '#FFFFFF', cream: '#FFF1DC', stone: '#DCE4F2', rock: '#A9B9DC', rockLow: '#7288C4', navy: '#16254A', blue: '#2F62E8', sky: '#9CC8FF',
  grass: '#86CF9C', leaf: '#3FA679', leafLight: '#66BF8B', sand: '#F6DDAE', orange: '#FF6A36', coral: '#FF9B73', gold: '#FFC64A', bronze: '#D28A4C', wood: '#C98B58', steel: '#8EA0C4', lamp: '#FFE3A0',
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const times = (n, fn) => { for (let i = 0; i < n; i += 1) fn(i); };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** `place`, then a unit box stretched to w, h, d and centred on x, y, z. */
export const stretch = (place, x, y, z, w, h, d) => mul(place, new Float32Array([w, 0, 0, 0, 0, h, 0, 0, 0, 0, d, 0, x, y, z, 1]));

/* ---------- shared pieces ---------- */
export function ground(m, seed, top, r = 7) {
  const rnd = seeded(seed * 991); const n = 22;
  const edge = Array.from({ length: n }, () => 0.93 + rnd() * 0.12);
  const ring = (k, y, wobble = 0) => edge.map((e, i) => { const a = (i / n) * Math.PI * 2; const q = r * k * e * (1 + (rnd() - 0.5) * wobble); return [Math.cos(a) * q, y + (rnd() - 0.5) * wobble * 2, Math.sin(a) * q]; });
  const rings = [ring(1, 0), ring(1.01, -0.45), ring(0.9, -1.1, 0.12), ring(0.66, -2.7, 0.3), ring(0.34, -4.4, 0.4)];
  m.face(rings[0], top, [0, -1, 0]);
  rings.slice(1).forEach((b, k) => b.forEach((p, i) => {
    const j = (i + 1) % n; const a = rings[k]; const color = [top, C.rock, C.rockLow, C.rockLow][k];
    m.face([a[i], a[j], b[j]], color, [0, -2, 0]); m.face([a[i], b[j], p], color, [0, -2, 0]);
  }));
  rings[4].forEach((p, i) => m.face([p, rings[4][(i + 1) % n], [0.3, -5.9, 0.2]], C.rockLow, [0, -3, 0]));
}
export const tree = (m, x, z, s = 1, pine = false) => {
  m.tube(x, 0, z, 0.1 * s, 0.08 * s, 0.7 * s, C.wood, 6);
  if (pine) { m.tube(x, 0.45 * s, z, 0.62 * s, 0, 1.2 * s, C.leaf, 7); m.tube(x, 1.05 * s, z, 0.46 * s, 0, s, C.leafLight, 7); } else m.ball(x, 1.2 * s, z, 0.66 * s, s > 0.9 ? C.leaf : C.leafLight, { rough: 0.08, seed: x + 4 });
};
export const person = (m, x, z, color, s = 1) => { m.tube(x, 0, z, 0.26 * s, 0.13 * s, 0.75 * s, color, 8); m.ball(x, 0.95 * s, z, 0.19 * s, C.cream); };

/* ---------- the world ---------- */
const FOCAL = 2.4;
/** Small or upright screens: boards are flat cards instead of part of the scene. */
export const FLAT = '(max-width: 899px), (max-aspect-ratio: 21/20), (max-height: 559px)';
/** Of those, a phone on its side keeps the card beside the scene; on the others it hangs below. */
const SIDEWAYS = '(max-height: 559px) and (min-aspect-ratio: 21/20)';

/**
 * scene: {
 *   radius, places: [{ draw, turn, y, top }], pins,
 *   sky: [edge, middle], dim: { day, night }   colours of space, and how dark the light is per theme
 *   stand(m), frame                            what a board stands on, and the colour of its frame
 *   moving(make)                               returns ({ on, wave, time }) => animated items for a frame
 * }
 */
export function createWorld(canvas, scene) {
  const gpu = createRenderer(canvas, { shadow: window.innerWidth < 900 ? 1280 : 2048 });
  if (!gpu) return null;
  const R = scene.radius;
  const places = scene.places.map((p) => ({ ...p, pos: [Math.sin(p.turn) * R, p.y, Math.cos(p.turn) * R] }));
  const LAST = places.length;
  const make = (fn) => gpu.mesh(model(fn));
  const land = places.map((p) => ({ mesh: make(p.draw), place: pose(...p.pos, p.turn) }));
  // dots marking the way up from place to place
  const trail = { place: pose(), mesh: make((m) => times(LAST - 1, (i) => times(8, (k) => {
    const f = 0.2 + k * 0.086; const a = lerp(places[i].turn, places[i + 1].turn, f);
    m.ball(Math.sin(a) * (R + 1), lerp(places[i].y, places[i + 1].y, f) + 1 + Math.sin(f * Math.PI) * 1.6, Math.cos(a) * (R + 1), 0.15, C.white, { glow: 1 });
  }))) };
  const plane = make((m) => {
    m.at(0, 0, 0, [0, Math.PI / 2], () => { m.tube(0, -1.2, 0, 0.06, 0.2, 1.3, C.white, 8); m.tube(0, 0.1, 0, 0.2, 0.17, 0.7, C.white, 8); m.tube(0, 0.8, 0, 0.17, 0, 0.5, C.orange, 8); });
    [-1, 1].forEach((s) => { m.box(s * 1.1, 0.08, 0.35, 2.1, 0.05, 0.5, C.white); m.at(s * 2.4, 0.15, 0.32, [0, 0, s * 0.3], () => m.box(0, 0, 0, 0.6, 0.05, 0.36, C.orange)); });
    m.box(0, 0.6, -1.15, 1.2, 0.05, 0.3, C.white); m.box(0, 0, -1.15, 0.06, 0.62, 0.34, C.orange);
  });
  const sheet = make((m) => m.box(0, -0.5, 0, 1, 1, 1, C.white, 0.75));
  const wood = make((m) => m.box(0, -0.5, 0, 1, 1, 1, scene.frame));
  const stand = make(scene.stand);
  const moving = scene.moving(make);

  let view = pose(); let box = { w: 1, h: 1 }; let full = 1; let flat = false; let tall = false; let detail = 1; let boards = [];
  const on = (i, ...local) => mul(land[i].place, pose(...local));

  /** Where the camera rests: 0 sees everything, then one stop per place. */
  const rest = (i) => {
    const aspect = box.w / box.h;
    if (i === 0) return { c: [0, places[LAST - 1].y * 0.38, 0], yaw: -0.16, pitch: 0.34, dist: Math.max(tall ? 74 : 68, ((tall ? 48 : 70) * FOCAL) / (2 * aspect)), reach: 30, side: 0.31 };
    const p = places[i - 1];
    return { c: [p.pos[0], p.pos[1] + 1.9, p.pos[2]], yaw: p.turn + 0.36, pitch: 0.4, dist: Math.max(tall ? 33 : 23.5, ((tall ? 16.5 : 35) * FOCAL) / (2 * aspect)), reach: 11, side: 0.42 };
  };
  const shift = (side) => [tall ? 0 : side, tall ? 0.42 : -0.02];
  const eyeOf = (c, yaw, pitch, dist) => [c[0] + Math.sin(yaw) * Math.cos(pitch) * dist, c[1] + Math.sin(pitch) * dist, c[2] + Math.cos(yaw) * Math.cos(pitch) * dist];

  return {
    isFlat: () => flat,
    setDetail(v) { detail = v; gpu.resize(v); },
    /** The scene is framed in the top `seen` pixels, which may be less than the whole canvas. */
    resize(seen) { gpu.resize(detail); full = canvas.clientHeight || 1; box = { w: canvas.clientWidth || 1, h: Math.min(full, seen || full) }; flat = window.matchMedia(FLAT).matches; tall = flat && !window.matchMedia(SIDEWAYS).matches; },

    /** Stands a board at every place. `rects` say where each should appear, in CSS pixels, when the camera rests there. */
    setBoards(rects) {
      boards = rects.map((r, n) => {
        const f = rest(n + 1); const depth = f.dist * 0.47; const [sx, sy] = shift(f.side);
        const x = (((r.x + r.w / 2) / box.w) * 2 - 1 - sx) * ((depth * box.w) / box.h / FOCAL);
        const y = (1 - ((r.y + r.h / 2) / box.h) * 2 - sy) * (depth / FOCAL);
        const unit = (2 * depth) / (FOCAL * box.h); // world units in one pixel at that depth
        const camera = pose(...eyeOf(f.c, f.yaw, f.pitch, f.dist), f.yaw, -f.pitch);
        // square to the camera, then turned a little towards the scene
        return { stood: mul(camera, pose(x, y, -depth, 0.1, 0.03)), ry: f.yaw + 0.1, w: r.w * unit, h: r.h * unit, show: 0, place: pose() };
      });
    },

    /** `at` is the stop, with fractions in between. `swing` is the visitor's own turn of the camera. */
    draw({ time, at, swing = 0, dark = false }) {
      const mood = dark ? 'night' : 'day';
      const i = Math.min(LAST - 1, Math.floor(at)); const f = at - i; const a = rest(i); const b = rest(i + 1);
      const mix = (k) => lerp(a[k], b[k], f);
      const c = a.c.map((v, n) => lerp(v, b.c[n], f));
      const dist = mix('dist') + (i ? Math.sin(f * Math.PI) * 9 : 0); // pull back between places
      const [sx, sy] = shift(mix('side')); const part = box.h / full;
      view = mul(lens(FOCAL * part, box.w / full, 2, 260, sx, 1 - (1 - sy) * part), look(eyeOf(c, mix('yaw') + swing, mix('pitch'), dist), c));
      const sa = mix('yaw') - 0.95; const sunDir = [Math.sin(sa) * 0.66, 0.75, Math.cos(sa) * 0.66];
      const wave = (s, o = 0) => Math.sin(time * s + o);
      const items = [...land, trail, ...moving({ on, wave, time })];

      // the glider circles whatever is in view
      const wide = i ? 0 : 1 - f; const turn = time * 0.42; const r = lerp(8.6, 25, wide);
      items.push({ mesh: plane, place: pose(c[0] + Math.sin(turn) * r, c[1] + lerp(3.6, 4, wide) + wave(0.7) * 0.5, c[2] + Math.cos(turn) * r, turn + Math.PI / 2, 0, -0.32, lerp(0.62, 1.5, wide)) });

      // a board rises into place as the camera arrives
      boards.forEach((bd, n) => {
        bd.show = smooth(0.42, 0.04, Math.abs(at - n - 1));
        if (!bd.show) return;
        const { w, h } = bd; const t = 0.2;
        bd.place = mul(pose(0, (bd.show - 1) * 10, 0), bd.stood);
        const add = (mesh, ...s) => items.push({ mesh, haze: 0, place: stretch(bd.place, ...s) });
        add(sheet, 0, 0, -0.06, w, h, 0.1);
        [-1, 1].forEach((s) => {
          add(wood, 0, s * (h / 2 + t / 2), 0, w + t * 2, t, 0.26); add(wood, s * (w / 2 + t / 2), 0, 0, t, h, 0.26);
          add(wood, s * w * 0.32, -h / 2 - 0.9, -0.1, 0.26, 1.8, 0.2);
        });
        const foot = apply(bd.place, [0, -h / 2 - 1.1, -0.1]);
        items.push({ mesh: stand, haze: 0, place: pose(foot[0], foot[1], foot[2], bd.ry, 0, 0, w / 7) });
      });

      gpu.draw(items, {
        view, sunDir, center: c, night: scene.dim[mood], sky: scene.sky,
        space: { time, dim: dark ? 0.75 : 1, turn: [(mix('yaw') + swing) * 0.32, at * 0.07] },
        reach: mix('reach') + Math.sin(f * Math.PI) * (i ? 4 : 0),
        fog: [lerp(9, 34, wide), lerp(27, 90, wide)], // what is not in focus fades into the sky
      });
    },

    /** Screen position, in CSS pixels, of a point at a place. */
    project(i, point) {
      const [x, y, , w] = apply(view, apply(land[i].place, point));
      return [((x / w) * 0.5 + 0.5) * box.w, (0.5 - (y / w) * 0.5) * full];
    },

    /** How far board `n` has risen (0 to 1), and the CSS transform that lays a `w` by `h` pixel page exactly on it. */
    board(n, w, h) {
      const bd = boards[n];
      if (!bd?.show) return { show: 0 };
      const m = mul(view, bd.place);
      const column = (x, y, o) => { // a direction (o = 0) or a point (o = 1) on the board, in homogeneous screen pixels
        const [cx, cy, q] = [0, 1, 3].map((r) => m[r] * x + m[4 + r] * y + o * m[12 + r]);
        return [(cx + q) * 0.5 * box.w, (q - cy) * 0.5 * full, q];
      };
      const o = column(-bd.w / 2, bd.h / 2, 1);
      if (o[2] <= 0) return { show: 0 };
      const css = (v) => `${v[0] / o[2]},${v[1] / o[2]},0,${v[2] / o[2]}`;
      return { show: bd.show, transform: `matrix3d(${css(column(bd.w / w, 0, 0))},${css(column(0, -bd.h / h, 0))},0,0,1,0,${css(o)})` };
    },

    destroy() { gpu.destroy(); },
  };
}
