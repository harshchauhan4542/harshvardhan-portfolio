/** Small 3D toolkit: matrices, a low-poly model builder and a WebGL2 renderer with soft shadows. */

/* ---------- maths (column-major 4x4) ---------- */
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
export const apply = (m, [x, y, z]) => [0, 1, 2, 3].map((r) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
/** Move, turn (y, then x, then z) and scale. */
export function pose(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)];
  return new Float32Array([
    s * (cy * cz + sy * sx * sz), s * cx * sz, s * (cy * sx * sz - sy * cz), 0,
    s * (sy * sx * cz - cy * sz), s * cx * cz, s * (sy * sz + cy * sx * cz), 0,
    s * sy * cx, -s * sx, s * cy * cx, 0,
    x, y, z, 1,
  ]);
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function look(eye, target) {
  const z = unit(sub(eye, target)); const x = unit(cross([0, 1, 0], z)); const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}
/** Perspective whose centre can be shifted, so the subject sits beside the text. */
export function lens(focal, aspect, near, far, sx, sy) {
  return new Float32Array([focal / aspect, 0, 0, 0, 0, focal, 0, 0, -sx, -sy, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
}
const ortho = (s, near, far) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (near - far), 0, 0, 0, (far + near) / (near - far), 1]);

/* ---------- models ---------- */
export function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

const ICO = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const mid = (a, b) => unit(a.map((x, i) => x + b[i]));
  return f.flatMap(([a, b, c]) => {
    const [A, B, C] = [v[a], v[b], v[c]]; const [p, q, r] = [mid(A, B), mid(B, C), mid(C, A)];
    return [[A, p, r], [B, q, p], [C, r, q], [p, q, r]];
  });
})();

/** Collects flat-shaded shapes. Every shape stands on its x, y, z; `glow` lights up at night. */
export function model(draw) {
  const out = [];
  let M = pose();
  const tri = (a, b, c, color, glow, mid) => {
    let n = cross(sub(b, a), sub(c, a));
    if (dot(n, sub(a.map((x, i) => (x + b[i] + c[i]) / 3), mid)) < 0) n = n.map((x) => -x); // always face outwards
    const w = unit([0, 1, 2].map((r) => M[r] * n[0] + M[4 + r] * n[1] + M[8 + r] * n[2]));
    const col = linear(color);
    [a, b, c].forEach((p) => out.push(...apply(M, p).slice(0, 3), ...w, ...col, glow));
  };
  const face = (pts, color, glow, mid) => { for (let i = 1; i < pts.length - 1; i += 1) tri(pts[0], pts[i], pts[i + 1], color, glow, mid); };
  const m = {
    /** Draws `fn` somewhere else; `turn` is an angle around y, or [y, x, z]. */
    at(x, y, z, turn, fn) {
      const keep = M; const [ry, rx, rz] = Array.isArray(turn) ? turn : [turn];
      M = mul(M, pose(x, y, z, ry, rx, rz)); fn(m); M = keep;
    },
    face: (pts, color, mid, glow = 0) => face(pts, color, glow, mid),
    box(x, y, z, w, h, d, color, glow = 0) {
      const mid = [x, y + h / 2, z];
      const p = (i, j, k) => [x + (i * w) / 2, y + j * h, z + (k * d) / 2];
      [[p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1)], [p(-1, 0, -1), p(1, 0, -1), p(1, 1, -1), p(-1, 1, -1)],
        [p(-1, 0, -1), p(-1, 0, 1), p(-1, 1, 1), p(-1, 1, -1)], [p(1, 0, -1), p(1, 0, 1), p(1, 1, 1), p(1, 1, -1)],
        [p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1)], [p(-1, 0, -1), p(1, 0, -1), p(1, 0, 1), p(-1, 0, 1)]].forEach((f) => face(f, color, glow, mid));
    },
    /** Cylinder or cone: radius `r0` at the bottom, `r1` at the top. */
    tube(x, y, z, r0, r1, h, color, sides = 10, glow = 0) {
      const mid = [x, y + h / 2, z];
      const ring = (r, yy) => Array.from({ length: sides }, (_, i) => { const a = (i / sides) * Math.PI * 2; return [x + Math.cos(a) * r, yy, z + Math.sin(a) * r]; });
      const A = ring(r0, y); const B = ring(r1, y + h);
      A.forEach((a, i) => { const j = (i + 1) % sides; const t = [...a]; face(r0 > 0.001 ? [t, A[j], B[j], B[i]] : [t, B[j], B[i]], color, glow, mid); });
      if (r0 > 0.001) face(A, color, glow, mid);
      if (r1 > 0.001) face(B, color, glow, mid);
    },
    ball(x, y, z, r, color, { squash = 1, rough = 0, seed = 3, glow = 0 } = {}) {
      const bump = (v) => 1 + rough * Math.sin(v[0] * 7.1 * seed + v[1] * 5.3 + v[2] * 9.7);
      ICO.forEach((t) => { const p = t.map((v) => { const k = r * bump(v); return [x + v[0] * k, y + v[1] * k * squash, z + v[2] * k]; }); tri(...p, color, glow, [x, y, z]); });
    },
    /** Gable roof with its ridge along x. */
    roof(x, y, z, w, h, d, color) {
      const mid = [x, y + h * 0.3, z]; const a = w / 2; const b = d / 2;
      const [l, r] = [[x - a, y + h, z], [x + a, y + h, z]];
      face([[x - a, y, z + b], [x + a, y, z + b], r, l], color, 0, mid); face([[x - a, y, z - b], [x + a, y, z - b], r, l], color, 0, mid);
      face([[x - a, y, z - b], [x - a, y, z + b], l], color, 0, mid); face([[x + a, y, z - b], [x + a, y, z + b], r], color, 0, mid);
      face([[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]], color, 0, mid);
    },
    /** Thin bar between two points. */
    bar(a, b, t, color, glow = 0) {
      const d = unit(sub(b, a)); const u = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const v = cross(d, u);
      const c = (p, i, j) => p.map((x, k) => x + ((u[k] * i + v[k] * j) * t) / 2); const mid = a.map((x, i) => (x + b[i]) / 2);
      const q = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
      q.forEach(([i, j], n) => { const [k, l] = q[(n + 1) % 4]; face([c(a, i, j), c(a, k, l), c(b, k, l), c(b, i, j)], color, glow, mid); });
    },
  };
  draw(m);
  return new Float32Array(out);
}

/* ---------- renderer ---------- */
const BACKDROP = `
uniform vec3 skyTop, skyLow; uniform vec2 size;
vec3 backdrop() {
  vec2 p = gl_FragCoord.xy / size;
  return mix(skyLow, skyTop, smoothstep(0., 1., length((p - vec2(.62, .34)) * vec2(1., .95)) * 1.35));
}`;
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c;
uniform mat4 view, sun, place; out vec3 N, S, W; out vec4 C;
void main() { vec4 w = place * vec4(p, 1.); W = w.xyz; N = mat3(place) * n; C = c; S = (sun * w).xyz * .5 + .5; gl_Position = view * w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 N, S, W; in vec4 C; out vec4 o;
uniform sampler2DShadow shade; uniform vec3 sunDir, focus; uniform float night, fogFrom, fogTo, alpha, texel, haze;
${BACKDROP}
void main() {
  vec3 n = normalize(N);
  float face = max(dot(n, sunDir), 0.), lit = 0., bias = .0012 + .003 * (1. - face);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) lit += texture(shade, vec3(S.xy + vec2(i, j) * texel * 1.3, S.z - bias));
  lit /= 9.;
  vec2 e = abs(S.xy - .5); lit = mix(lit, 1., smoothstep(.46, .5, max(e.x, e.y)));
  vec3 ambient = mix(vec3(.2, .26, .5), vec3(.5, .62, .86), n.y * .5 + .5);
  vec3 day = ambient + vec3(1.05, .95, .78) * face * lit;
  vec3 dark = ambient * .34 + vec3(.3, .4, .72) * face * lit;
  vec3 c = C.rgb * mix(mix(day, dark, night), vec3(1.15), C.a * mix(.25, 1., night));
  c = pow(min(c, 1.), vec3(1. / 2.2));
  o = vec4(mix(c, backdrop(), smoothstep(fogFrom, fogTo, length(W - focus)) * .9 * haze), alpha);
}`;
const FLAT_VS = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., .9999, 1.); }`;
const FLAT_FS = `#version 300 es
precision highp float; out vec4 o; ${BACKDROP} void main() { o = vec4(backdrop(), 1.); }`;
const DEPTH_VS = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 sun, place; void main() { gl_Position = sun * place * vec4(p, 1.); }`;
const DEPTH_FS = `#version 300 es
precision mediump float; void main() {}`;


/* ---------- space: dots at many depths, and streaks of wind ---------- */
const DOT_VS = `#version 300 es
layout(location=0) in vec4 s; uniform vec2 turn; uniform float time, dpr; out vec3 c; out float r;
void main() {
  float near = pow(s.z, 6.); // most are far away
  float x = fract(s.x + turn.x * (.12 + near) + time * (.0012 + .012 * near));
  float y = fract(s.y + turn.y * (.12 + near));
  r = (1. + s.z * 1.1 + near * 5.5) * mix(1.2, .7, x) * dpr; // finer and denser to the right
  c = s.w < .2 ? vec3(1., .5, .25) : s.w < .58 ? vec3(.66, .83, 1.) : vec3(1.);
  gl_Position = vec4(vec2(x, y) * 2.06 - 1.03, .9999, 1.); gl_PointSize = r + 1.;
}`;
const DOT_FS = `#version 300 es
precision mediump float; in vec3 c; in float r; out vec4 o; uniform float dim;
void main() { o = vec4(c, dim * clamp((r + 1.) * (.5 - length(gl_PointCoord - .5)) + .25, 0., 1.)); }`;
const STREAK_VS = `#version 300 es
layout(location=0) in vec4 s; layout(location=1) in vec2 corner; uniform vec2 turn, size; uniform float time, dpr; out float a;
void main() {
  float len = mix(.035, .16, s.z * s.z);
  float x = fract(s.x + turn.x * .8 + time * mix(.015, .05, s.w)) * 1.4 - .2;
  vec2 p = vec2(x + (corner.x - .5) * len, fract(s.y + turn.y * .6) + (corner.x - .5) * len * (s.w - .5) * .16);
  p.y += (corner.y - .5) * 2. * dpr / size.y;
  a = smoothstep(0., .06, corner.x); gl_Position = vec4(p * 2. - 1., .9999, 1.);
}`;
const STREAK_FS = `#version 300 es
precision mediump float; in float a; out vec4 o; uniform float dim; void main() { o = vec4(.8, .88, 1., a * .9 * dim); }`;

export function createRenderer(canvas, { shadow = 2048 } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) return null;
  const program = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    const un = {};
    return {
      use: () => gl.useProgram(p),
      set(values) {
        Object.entries(values).forEach(([k, v]) => {
          const l = k in un ? un[k] : (un[k] = gl.getUniformLocation(p, k));
          if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else gl[`uniform${v.length}fv`](l, v);
        });
      },
    };
  };
  const main = program(VS, FS); const flat = program(FLAT_VS, FLAT_FS); const depth = program(DEPTH_VS, DEPTH_FS);
  const dots = program(DOT_VS, DOT_FS); const streaks = program(STREAK_VS, STREAK_FS);
  const blank = gl.createVertexArray();
  const rnd = seeded(4542);
  const attributes = (data, sizes) => {
    const vao = gl.createVertexArray(); const stride = sizes.reduce((x, y) => x + y) * 4; let at = 0;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    sizes.forEach((n, l) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, at); at += n * 4; });
    return vao;
  };
  const DOTS = 7000; const STREAKS = 46;
  const dotVao = attributes(Float32Array.from({ length: DOTS * 4 }, rnd), [4]);
  const streakVao = attributes(new Float32Array(Array.from({ length: STREAKS }, () => {
    const s = [rnd(), rnd(), rnd(), rnd()];
    return [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].flatMap((c) => [...s, ...c]);
  }).flat()), [4, 2]);

  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, shadow, shadow, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  return {
    mesh(data) {
      return { vao: attributes(data, [3, 3, 4]), count: data.length / 10 };
    },
    resize(detail = 1) {
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 1.75) * detail);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    },
    /** items: [{ mesh, place, alpha?, haze? }]; haze 0 keeps an item clear of the fog */
    draw(items, { view, sunDir, center, reach, night, fog, sky, space }) {
      const sun = mul(ortho(reach, 1, 160), look(center.map((c, i) => c + sunDir[i] * 80), center));
      const run = (p, list) => list.forEach((it) => { p.set(p === main ? { place: it.place, haze: it.haze ?? 1 } : { place: it.place }); gl.bindVertexArray(it.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, it.mesh.count); });
      const solid = items.filter((i) => !i.alpha); const clear = items.filter((i) => i.alpha);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, shadow, shadow); gl.clear(gl.DEPTH_BUFFER_BIT);
      depth.use(); depth.set({ sun }); run(depth, solid);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
      const shared = { skyTop: sky[0], skyLow: sky[1], size: [canvas.width, canvas.height] };
      gl.depthMask(false); flat.use(); flat.set(shared); gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const dpr = canvas.width / (canvas.clientWidth || 1);
      const flow = { ...space, dpr }; // { turn, time, dim }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      dots.use(); dots.set(flow); gl.bindVertexArray(dotVao); gl.drawArrays(gl.POINTS, 0, Math.min(DOTS, Math.round((canvas.width * canvas.height) / (dpr * dpr) / 190)));
      streaks.use(); streaks.set({ ...flow, size: shared.size }); gl.bindVertexArray(streakVao); gl.drawArrays(gl.TRIANGLES, 0, (canvas.clientWidth < 900 ? 16 : STREAKS) * 6);
      gl.disable(gl.BLEND); gl.depthMask(true);
      main.use();
      main.set({ ...shared, view, sun, sunDir, focus: center, night, fogFrom: fog[0], fogTo: fog[1], alpha: 1, texel: 1 / shadow });
      run(main, solid);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      clear.forEach((i) => { main.set({ alpha: i.alpha }); run(main, [i]); });
      gl.depthMask(true);
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
