/**
 * A low-poly mountain flight, drawn in WebGL: sky, terrain, pine woods, birds and a glider.
 * The time of day, the camera's climb and the steering all come from the caller.
 */
const COMMON = `
precision highp float;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}`;

const SKY_VS = 'attribute vec2 p; varying vec2 v; void main() { v = p; gl_Position = vec4(p, 0., 1.); }';
const SKY_FS = `${COMMON}
varying vec2 v;
uniform vec3 top, low, sun; uniform vec2 sunAt, moonAt; uniform float horizon, aspect, stars, t, roll, glow, cloud;
void main() {
  vec2 p = vec2(v.x * aspect, v.y - horizon);
  p = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * p;
  float h = clamp(p.y / 1.25, 0., 1.);
  vec3 c = mix(low, top, pow(h, .55));
  // stars
  vec2 g = p * 46.; vec2 id = floor(g); float s = hash(id);
  float tw = .6 + .4 * sin(t * 2. + s * 60.);
  c += stars * step(.93, s) * smoothstep(.2, .02, length(fract(g) - .5 - (hash(id + 7.) - .5) * .5)) * tw * smoothstep(.02, .5, h);
  // a crescent moon, gone by sunrise
  float m = length(p - moonAt), night = min(stars * 1.5, 1.);
  c += vec3(.5, .62, 1.) * night * .16 * exp(-m * 5.);
  c = mix(c, vec3(.93, .95, 1.), night * smoothstep(.064, .06, m) * smoothstep(.054, .06, length(p - moonAt - vec2(.03, .016))));
  // sun
  float d = length(p - sunAt);
  c += sun * glow * (.42 * exp(-d * 2.6) + .3 * exp(-d * 8.));
  c = mix(c, mix(sun, vec3(1.), .55), glow * smoothstep(.152, .146, d));
  // long thin clouds, lit from below
  float k = noise(vec2(p.x * 1.5 + t * .012, p.y * 11.)) * .6 + noise(vec2(p.x * 4. - t * .02, p.y * 26.)) * .4;
  c = mix(c, mix(low, vec3(1.), .35), smoothstep(.56, .86, k) * smoothstep(.02, .2, p.y) * smoothstep(.95, .3, p.y) * .55 * cloud);
  gl_FragColor = vec4(c, 1.);
}`;

const PROJECT = `
uniform float pitch, camY, aspect, focal, roll;
vec4 project(vec3 p) {
  p.y -= camY;
  float y = p.y * cos(pitch) - p.z * sin(pitch), z = p.y * sin(pitch) + p.z * cos(pitch);
  vec2 q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * vec2(p.x, y);
  return vec4(q.x * focal / aspect, q.y * focal, z * 1.00222 - .20022, z);
}`;

const LAND = `
uniform vec2 at; varying vec3 w; varying float dist;
const float cell = 1.35;
float land(vec2 p) {
  float valley = p.x - sin(p.y * .045) * 7.;
  float n = noise(p * .075) * .6 + noise(p * .17 + 9.) * .3 + noise(p * .42) * .1;
  float ridge = pow(n, 1.7) * 27.;
  return ridge * smoothstep(2.5, 24., abs(valley)) + noise(p * .5) * .7 * smoothstep(1.5, 4., abs(valley));
}`;
const LAND_VS = `${COMMON}${PROJECT}${LAND}
attribute vec2 g;
void main() {
  vec2 snap = floor(at / cell) * cell;            // the grid moves in whole cells so peaks do not shimmer
  vec2 p = g * cell + snap;
  w = vec3(p.x, land(p), p.y);
  vec3 c = vec3(p.x - at.x, w.y, p.y - at.y);
  dist = length(c.xz);
  gl_Position = project(c);
}`;
const LAND_FS = `
#extension GL_OES_standard_derivatives : enable
${COMMON}
varying vec3 w; varying float dist;
uniform float t; uniform vec3 shade, light, low, top;
void main() {
  vec3 n = normalize(cross(dFdx(w), dFdy(w))); if (n.y < 0.) n = -n;
  float d = clamp(dot(n, normalize(vec3(.35, .5, .8))), 0., 1.);
  vec3 c = mix(shade, light, pow(1. - d, 1.5) * .25 + pow(clamp(dot(n, normalize(vec3(-.75, .55, -.1))), 0., 1.), 1.4) * .85);
  c = mix(c, mix(light, vec3(1.), .5), smoothstep(10., 15., w.y) * n.y * .7); // snow line
  vec3 river = mix(low, top, .25);                                               // mirrors the sky, with ripples
  float glint = smoothstep(.66, .8, noise(vec2(w.x * 1.1 + sin(w.z * .3), w.z * 5. - t * .7))) * smoothstep(45., 12., dist) * smoothstep(6., 20., dist);
  c = mix(mix(river, mix(light, vec3(1.), .4), glint * .4), c, smoothstep(.02, .35, w.y));
  gl_FragColor = vec4(mix(c, low, smoothstep(22., 82., dist)), 1.);
}`;

/* Pines stand on a lattice that moves with the camera; each one's place, size and presence come from its cell. */
const TREE_VS = `${COMMON}${PROJECT}${LAND}
attribute vec2 s; attribute vec3 p; attribute float k; varying float leaf;
float ground(vec2 q) { // the height of the drawn triangle, so trunks meet the land
  vec2 i = floor(q / cell), f = q / cell - i; float b = land((i + vec2(1., 0.)) * cell), c = land((i + vec2(0., 1.)) * cell);
  if (f.x + f.y < 1.) { float a = land(i * cell); return a + (b - a) * f.x + (c - a) * f.y; }
  float d = land((i + 1.) * cell); return d + (c - d) * (1. - f.x) + (b - d) * (1. - f.y);
}
void main() {
  const float gap = 1.7;
  vec2 id = s + floor(at / gap); float r = hash(id * .731 + 3.1);
  vec2 q = (id + .15 + .7 * vec2(hash(id + 11.3), hash(id + 27.9))) * gap;
  gl_Position = vec4(2., 2., 2., 1.); leaf = k; w = vec3(0.); dist = 0.;
  if (r > smoothstep(.3, .62, noise(q * .11 + 40.)) * .95) return; // woods and clearings
  float h = ground(q);
  float size = (.75 + r * .75) * smoothstep(.5, 1.1, h) * smoothstep(11., 8., h) * smoothstep(74., 60., length(q - at));
  if (size < .15) return;
  float a = r * 40.; vec3 v = p * vec3(size * .95, size * (1. + hash(id + 5.) * .5), size * .95);
  v.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * v.xz;
  w = vec3(q.x, h - .12, q.y) + v;
  vec3 c = vec3(w.x - at.x, w.y, w.z - at.y); dist = length(c.xz);
  gl_Position = project(c);
}`;
const TREE_FS = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 w; varying float dist, leaf; uniform vec3 shade, light, low;
void main() {
  vec3 n = normalize(cross(dFdx(w), dFdy(w))); if (n.y < 0.) n = -n;
  float d = pow(clamp(dot(n, normalize(vec3(-.75, .55, -.1))), 0., 1.), 1.2);
  vec3 c = leaf < 0. ? mix(shade, light, .25) * vec3(.9, .7, .6) : mix(shade * vec3(.6, .95, .8), light * vec3(.42, .86, .62), .1 + d * .62 + leaf * .14);
  gl_FragColor = vec4(mix(c, low, smoothstep(22., 82., dist)), 1.);
}`;

const BIRD_VS = `${PROJECT}
attribute vec3 p; uniform vec3 pos; uniform float flap, face, size; varying float l;
void main() {
  float span = abs(p.x); vec3 v = p;
  v.y += sin(flap) * span * .55 + sin(flap - 1.1) * max(span - .45, 0.) * .7; // the wing tips follow late
  v.y -= p.z * .5; // tilted, so the wings show from behind
  v.x *= 1. - .12 * abs(sin(flap)); l = .82 + .18 * step(0., p.x);
  v.xz = mat2(cos(face), -sin(face), sin(face), cos(face)) * v.xz;
  gl_Position = project(v * size + pos + vec3(0., camY, 0.));
}`;
const BIRD_FS = 'precision mediump float; varying float l; uniform vec3 tint; void main() { gl_FragColor = vec4(tint * l, 1.); }';

const PLANE_VS = `${PROJECT}
attribute vec3 p, n; attribute float k; uniform vec3 pos; uniform float bank, nose; varying float l, mark;
vec3 turn(vec3 v) {
  v.xy = mat2(cos(bank), sin(bank), -sin(bank), cos(bank)) * v.xy;
  v.yz = mat2(cos(nose), -sin(nose), sin(nose), cos(nose)) * v.yz;
  return v;
}
void main() { vec3 m = turn(n); l = .62 + .38 * abs(dot(m, normalize(vec3(-.5, .8, -.4)))); mark = k; gl_Position = project(turn(p) + pos + vec3(0., camY, 0.)); }`;
const PLANE_FS = `
precision mediump float; varying float l, mark; uniform vec3 tint;
void main() { gl_FragColor = vec4(mix(vec3(1.), vec3(.95, .38, .18), mark) * mix(tint, vec3(1.), l * .75) * l, 1.); }`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** The sky's colours through the flight; the last stop is filled in from the page's theme. */
const DAY = [
  { at: 0, top: '#050A1E', low: '#1C2F70', shade: '#080F2B', light: '#34509F', sun: '#FF9A66' },
  { at: 0.3, top: '#0D1C5C', low: '#7E3F74', shade: '#0C1742', light: '#8A5A9A', sun: '#FF8A55' },
  { at: 0.55, top: '#1A3FB0', low: '#E8623C', shade: '#14266E', light: '#F0805A', sun: '#FFB070' },
  { at: 0.76, top: '#1F4CC4', low: '#EE7A4A', shade: '#1E3C98', light: '#FFA679', sun: '#FFC98A' },
  { at: 0.87, top: '#3A70E0', low: '#FFD6AE', shade: '#2F5AC0', light: '#FFD3AC', sun: '#FFE6B8' },
];

/** One pine (trunk and three tiers), repeated for every lattice cell the camera can see. */
function woods(small) {
  const pine = []; const turn = (i, n, r) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r];
  for (let i = 0; i < 3; i += 1) {
    const [ax, az] = turn(i, 3, 0.09); const [bx, bz] = turn(i + 1, 3, 0.09);
    pine.push([ax, 0, az, -1], [bx, 0, bz, -1], [bx, 0.5, bz, -1], [ax, 0, az, -1], [bx, 0.5, bz, -1], [ax, 0.5, az, -1]);
  }
  [[0.35, 1.15, 0.6, 0], [0.85, 1.6, 0.46, 0.5], [1.3, 2.1, 0.31, 1]].forEach(([y, top, r, k]) => {
    for (let i = 0; i < 6; i += 1) { const [ax, az] = turn(i, 6, r); const [bx, bz] = turn(i + 1, 6, r); pine.push([ax, y, az, k], [bx, y, bz, k], [0, top, 0, k]); }
  });
  const out = [];
  for (let z = 1; z < (small ? 32 : 43); z += 1) {
    const reach = Math.ceil(5 + z * (small ? 0.75 : 1.4));
    for (let x = -reach; x <= reach; x += 1) pine.forEach((v) => out.push(x, z, ...v));
  }
  return new Float32Array(out);
}

/** A gull: a slim body and two wings of two panels each, spanning -1 to 1. */
const BIRD = new Float32Array([
  [0, 0, 0.42], [0.07, 0, 0], [-0.07, 0, 0], [0.07, 0, 0], [0.09, 0, -0.42], [-0.09, 0, -0.42], [0.07, 0, 0], [-0.09, 0, -0.42], [-0.07, 0, 0],
  ...[1, -1].flatMap((s) => [[0, 0, 0.22], [s * 0.45, 0, 0.28], [s * 0.45, 0, -0.08], [0, 0, 0.22], [s * 0.45, 0, -0.08], [0, 0, -0.2], [s * 0.45, 0, 0.28], [s, 0, -0.12], [s * 0.45, 0, -0.08]]),
].flat());

/** Where each bird is, relative to the camera: a V crossing high up, and three keeping the glider company. */
function birds(time, half) {
  const flock = [0, 1, -1, 2, -2, 3, -3, 4].map((n, i) => {
    const back = Math.abs(n) * 1.7; const z = 36; const reach = z * half + 16;
    const x = ((time * 2.1 + reach * 0.6 - 42 + reach * 2) % (reach * 2)) - reach;
    return { pos: [x - back * 0.9 + n * 0.5, 11.5 + Math.sin(time * 0.5 + i) * 0.25, z - back * 0.3 - n * 1.5], size: 0.95, face: 0.85, flap: time * 5.2 + i * 0.8 };
  });
  const near = [[5, -1.9, 15], [7, -2.1, 16.6], [6.2, -1.2, 18.4]].map(([x, y, z], i) => ({
    pos: [x * Math.min(1, half * 1.3) + Math.sin(time * 0.31 + i * 2) * 0.7, y + Math.sin(time * 0.7 + i * 1.7) * 0.35, z], size: 0.7, face: 0.2 + Math.sin(time * 0.31 + i * 2 + 1.5) * 0.25,
    flap: time * 7 + i * 2.1,
  }));
  return [...flock, ...near];
}

function glider() {
  const tris = [];
  const tri = (a, b, c, k = 0) => {
    const u = b.map((v, i) => v - a[i]); const v = c.map((x, i) => x - a[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = Math.hypot(...n) || 1;
    [a, b, c].forEach((p) => tris.push(...p, ...n.map((x) => x / m), k));
  };
  const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const ring = (z, r, y = 0) => [[0, y + r, z], [r, y, z], [0, y - r, z], [-r, y, z]];
  const A = ring(1, 0.17); const B = ring(-0.2, 0.17); const C = ring(-1.95, 0.05, 0.06);
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    tri([0, -0.02, 1.7], A[i], A[j], i === 0 || i === 3 ? 1 : 0); quad(A[i], B[i], B[j], A[j]); quad(B[i], C[i], C[j], B[j]);
  }
  [1, -1].forEach((s) => {
    const at = (x, y, z) => [s * x, y, z];
    quad(at(0.12, 0.12, 0.62), at(1.7, 0.22, 0.42), at(1.7, 0.22, -0.02), at(0.12, 0.12, -0.12));
    quad(at(1.7, 0.22, 0.42), at(2.75, 0.4, 0.2), at(2.75, 0.4, -0.06), at(1.7, 0.22, -0.02));
    quad(at(2.75, 0.4, 0.2), at(3.1, 0.6, 0.08), at(3.1, 0.6, -0.08), at(2.75, 0.4, -0.06), 1);
    quad(at(0, 0.62, -1.72), at(0.72, 0.64, -1.8), at(0.72, 0.64, -1.98), at(0, 0.62, -2.05));
  });
  quad([0, 0.08, -1.45], [0, 0.62, -1.72], [0, 0.62, -2.05], [0, 0.04, -1.95], 1);
  return new Float32Array(tris);
}

function program(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  const at = {}; const un = {};
  return {
    use: () => gl.useProgram(p),
    attr(name, size, stride, offset) { const l = at[name] ?? (at[name] = gl.getAttribLocation(p, name)); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, offset * 4); },
    set(values) {
      Object.entries(values).forEach(([name, v]) => {
        const l = name in un ? un[name] : (un[name] = gl.getUniformLocation(p, name));
        if (typeof v === 'number') gl.uniform1f(l, v); else gl[`uniform${v.length}fv`](l, v);
      });
    },
  };
}

export function createFlight(canvas, { small }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
  const sky = program(gl, SKY_VS, SKY_FS); const land = program(gl, LAND_VS, LAND_FS); const plane = program(gl, PLANE_VS, PLANE_FS);
  const tree = program(gl, TREE_VS, TREE_FS); const bird = program(gl, BIRD_VS, BIRD_FS);
  const buffer = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
  const quadBuf = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const NX = small ? 70 : 124; const NZ = 66; // cells across and ahead
  const verts = new Float32Array((NX + 1) * (NZ + 1) * 2); const idx = new Uint16Array(NX * NZ * 6);
  for (let z = 0, i = 0; z <= NZ; z += 1) for (let x = 0; x <= NX; x += 1) { verts[i++] = x - NX / 2; verts[i++] = z; }
  for (let z = 0, i = 0; z < NZ; z += 1) for (let x = 0; x < NX; x += 1) { const a = z * (NX + 1) + x; idx.set([a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1], i); i += 6; }
  const landBuf = buffer(verts); const landIdx = buffer(idx, gl.ELEMENT_ARRAY_BUFFER);
  const mesh = glider(); const planeBuf = buffer(mesh);
  const wood = woods(small); const woodBuf = buffer(wood); const birdBuf = buffer(BIRD);
  let end = null; let W = 1; let H = 1; let detail = 1;

  return {
    /** Sets the colour the flight climbs into (the next section's background). */
    setEnd(color) { end = { at: 1, top: color, low: color, shade: '#3D6FD0', light: '#FFFFFF', sun: '#FFFFFF' }; },
    resize() {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 1.75) * detail);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    },
    setDetail(v) { detail = v; this.resize(); },
    draw(time, progress, steer) {
      const stops = end ? [...DAY, end] : DAY;
      let i = 0; while (i < stops.length - 2 && progress > stops[i + 1].at) i += 1;
      const a = stops[i]; const b = stops[i + 1]; const k = clamp((progress - a.at) / (b.at - a.at));
      const col = (n) => rgb(a[n]).map((v, j) => lerp(v, rgb(b[n])[j], k));
      const c = { top: col('top'), low: col('low'), shade: col('shade'), light: col('light'), sun: col('sun') };
      const climb = smooth(0.79, 1.02, progress);
      const aspect = W / H; const focal = aspect < 1 ? 1.15 : 1.5;
      const pitch = lerp(-0.13, 0.75, climb); const camY = 10 + climb * 26;
      const roll = -steer * 0.1 + Math.sin(time * 0.4) * 0.012;
      const horizon = -Math.tan(pitch) * focal;
      const at = [steer * 5 + Math.sin(time * 0.11) * 2, time * 5 + progress * 150];
      at[0] += Math.sin((at[1] + 12) * 0.045) * 7; // keep to the valley

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      sky.use(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); sky.attr('p', 2, 2, 0);
      sky.set({
        top: c.top, low: c.low, sun: c.sun, horizon, aspect, t: time, roll,
        sunAt: [aspect < 1 ? 0.12 : 0.5, lerp(-0.3, 0.34, smooth(0.61, 0.95, progress))],
        moonAt: [aspect * -0.7, aspect < 1 ? 0.46 : 0.57],
        cloud: 1 - smooth(0.9, 0.99, progress), // gone by the end, so the next section joins without an edge
        stars: 1 - smooth(0.15, 0.5, progress), glow: smooth(0.25, 0.5, progress) * (1 - smooth(0.9, 0.99, progress)),
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.DEPTH_TEST);
      const cam = { pitch, camY, aspect, focal, roll };
      if (progress < 0.995) {
        land.use(); gl.bindBuffer(gl.ARRAY_BUFFER, landBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, landIdx); land.attr('g', 2, 2, 0);
        land.set({ ...cam, at, t: time % 600, shade: c.shade, light: c.light, low: c.low, top: c.top });
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        tree.use(); gl.bindBuffer(gl.ARRAY_BUFFER, woodBuf); tree.attr('s', 2, 6, 0); tree.attr('p', 3, 6, 2); tree.attr('k', 1, 6, 5);
        tree.set({ ...cam, at, shade: c.shade, light: c.light, low: c.low });
        gl.drawArrays(gl.TRIANGLES, 0, Math.floor((wood.length / 6) * detail / 72) * 72); // nearest first

        // birds: pale at night, dark against the sunrise
        const dusk = smooth(0.36, 0.56, progress);
        bird.use(); gl.bindBuffer(gl.ARRAY_BUFFER, birdBuf); bird.attr('p', 3, 3, 0);
        bird.set({ ...cam, tint: c.shade.map((v, j) => lerp(lerp(c.light[j], 1, 0.55), v * 0.8, dusk)) });
        const stay = 1 - smooth(0.86, 0.94, progress); // the flight ends in clear sky
        if (stay) birds(time, aspect / focal).forEach((b) => { bird.set({ ...b, size: b.size * stay }); gl.drawArrays(gl.TRIANGLES, 0, BIRD.length / 3); });
      }

      // the glider leads the camera, then pulls up and away
      const away = smooth(0.86, 1.06, progress);
      const ahead = (aspect < 1 ? 15 : 11.5) + away * 60;
      plane.use(); gl.bindBuffer(gl.ARRAY_BUFFER, planeBuf);
      plane.attr('p', 3, 7, 0); plane.attr('n', 3, 7, 3); plane.attr('k', 1, 7, 6);
      plane.set({
        ...cam, tint: c.low,
        pos: [steer * 1.5 + away * 16, ahead * Math.tan(pitch) - 2.5 + Math.sin(time * 0.9) * 0.16 + away * 16, ahead],
        bank: -steer * 0.6 + Math.sin(time * 0.55) * 0.07 - away * 0.4, nose: pitch * 0.8 + 0.1 + away * 0.15,
      });
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 7);
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
