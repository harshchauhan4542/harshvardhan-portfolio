import { SHAPES } from './shapes';

const POINTS_VS = `
precision highp float;
attribute vec4 a, b; attribute vec3 r;
uniform float m, t, size, unit; uniform mat3 rot; uniform vec2 res, center, mouse;
varying float tone, fade;
void main() {
  float k = smoothstep(0., 1., clamp(m * 1.5 - r.x * .5, 0., 1.));
  vec3 p = mix(a.xyz, b.xyz, k);
  // between shapes, particles are carried off by the wind
  float f = sin(3.14159 * k);
  p += f * vec3(-.25 - r.y * 1.1, sin(r.z * 6.28 + k * 4.) * .45, cos(r.y * 6.28 + k * 3.) * .6);
  p += .007 * sin(t * 1.4 + r * 40.);
  vec3 q = rot * p;
  float w = 4.6 / (4.6 - q.z);
  vec2 s = center + q.xy * unit * w;
  vec2 d = s - mouse; float l = length(d) + .001;
  s += d / l * exp(-l * l / 9000.) * 46. * (.4 + r.y);
  gl_Position = vec4(s / res * 2. - 1., 0., 1.);
  gl_PointSize = size * (1.1 + r.z * r.z * 1.7) * w;
  tone = mix(a.w, b.w, k);
  fade = clamp(.74 + q.z * .34, .36, 1.);
}`;
const POINTS_FS = `
precision mediump float;
varying float tone, fade;
void main() {
  float d = length(gl_PointCoord - .5);
  vec3 c = tone > 0. ? mix(vec3(1.), vec3(1., .53, .26), tone) : mix(vec3(1.), vec3(.6, .8, 1.), -tone);
  gl_FragColor = vec4(c, fade * smoothstep(.5, .32, d));
}`;
const WIND_VS = `
precision highp float;
attribute vec4 w; // start, height, depth, which end
uniform float t; uniform vec2 res;
varying float al;
void main() {
  float x = fract(w.x - t * (.035 + w.z * .07)) * 1.5 - .25;
  x += w.w * (.04 + w.z * .12);
  float bend = .035 * sin(x * 3.1 + w.y * 5.);
  gl_Position = vec4(x * 2. - 1., (w.y + bend) * 2. - 1., 0., 1.);
  al = (1. - w.w) * (.22 + w.z * .5);
}`;
const WIND_FS = `
precision mediump float; varying float al;
void main() { gl_FragColor = vec4(.75, .86, 1., al); }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  return p;
}

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

function rotation(yaw, pitch, roll) {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  // roll about the view axis, after pitch, after yaw (column-major)
  return [
    cr * cy - sr * sp * sy, sr * cy + cr * sp * sy, -cp * sy,
    -sr * cp, cr * cp, sp,
    cr * sy + sr * sp * cy, sr * sy - cr * sp * cy, cp * cy,
  ];
}

/**
 * Draws a list of shapes as one body of particles and morphs between them.
 * `state.at` is the position in the list: 0 is the first shape, 1.5 is halfway
 * between the second and third. Returns null where WebGL is missing.
 */
export function createParticles(canvas, names, { count, layout }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
  const points = program(gl, POINTS_VS, POINTS_FS);
  const wind = program(gl, WIND_VS, WIND_FS);
  const buffer = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const shapes = names.map((n) => ({ ...SHAPES[n], buf: buffer(SHAPES[n].make(count)) }));
  const rnd = buffer(Float32Array.from({ length: count * 3 }, Math.random));
  const GUSTS = 90;
  const gusts = new Float32Array(GUSTS * 8);
  for (let i = 0; i < GUSTS; i += 1) {
    const g = [Math.random(), Math.random(), Math.random() ** 2];
    gusts.set([...g, 0, ...g, 1], i * 8);
  }
  const windBuf = buffer(gusts);
  const cache = new Map();
  const u = (p, n) => { const k = `${p === points}${n}`; if (!cache.has(k)) cache.set(k, gl.getUniformLocation(p, n)); return cache.get(k); };
  const attr = (p, name, buf, size) => { const l = gl.getAttribLocation(p, name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 1; let H = 1; let dpr = 1; let detail = 1;
  return {
    resize() {
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2) * detail);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    },
    setDetail(v) { detail = v; this.resize(); },
    draw(time, { at, lookX, lookY, mouseX, mouseY }) {
      const i = Math.min(Math.floor(at), shapes.length - 2);
      const m = Math.min(1, at - i);
      const A = shapes[i]; const B = shapes[i + 1]; const k = ease(m);
      const { x, y, unit } = layout(W, H);
      const sway = Math.sin(time * 0.5);
      const rot = rotation(
        lerp(A.yaw, B.yaw, k) + lookX * 0.4 + sway * 0.07,
        lerp(A.pitch, B.pitch, k) + lookY * 0.25 + Math.sin(time * 0.37) * 0.04,
        lerp(A.roll, B.roll, k) - lookX * 0.14 + sway * 0.03,
      );
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(wind);
      attr(wind, 'w', windBuf, 4);
      gl.uniform1f(u(wind, 't'), time);
      gl.drawArrays(gl.LINES, 0, GUSTS * 2);

      gl.useProgram(points);
      attr(points, 'a', A.buf, 4); attr(points, 'b', B.buf, 4); attr(points, 'r', rnd, 3);
      gl.uniform1f(u(points, 'm'), m); gl.uniform1f(u(points, 't'), time);
      gl.uniform1f(u(points, 'size'), dpr * Math.max(1.15, Math.min(1.9, unit / 165)));
      gl.uniform1f(u(points, 'unit'), unit * lerp(A.scale, B.scale, k));
      gl.uniformMatrix3fv(u(points, 'rot'), false, rot);
      gl.uniform2f(u(points, 'res'), W, H);
      gl.uniform2f(u(points, 'center'), x, H - y + Math.sin(time * 0.8) * 6);
      gl.uniform2f(u(points, 'mouse'), mouseX, H - mouseY);
      gl.drawArrays(gl.POINTS, 0, Math.round(count * detail));
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
