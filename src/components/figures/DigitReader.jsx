import { useEffect, useRef, useState } from 'react';
import { EXAMPLES, read, toPixels } from '../../lib/digits';
import { prefersReducedMotion } from '../../lib/motion';
import { watchVisible } from '../../lib/visible';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hex = (s) => { const h = s.trim().slice(1); const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h; return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)); }; // the build shortens #FFFFFF to #FFF
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, k = 1, a = 1) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(' ')} / ${a})`;

/** Where each layer's cells stand: across (x), up (y) and deep (z). The picture is 8 x 8, the answer is a column. */
const grid = (x, rows, cols, gap, size) => Array.from({ length: rows * cols }, (_, i) => ({ p: [x, ((rows - 1) / 2 - Math.floor(i / cols)) * gap, ((i % cols) - (cols - 1) / 2) * gap], size }));
const LAYERS = [grid(-5.6, 8, 8, 0.62, 0.55), grid(-1.5, 6, 4, 0.84, 0.46), grid(2.4, 4, 4, 0.98, 0.5), grid(5.9, 10, 1, 0.6, 0.44)];
const CELLS = LAYERS.flatMap((l, layer) => l.map((c, i) => ({ ...c, layer, i })));
const FACES = [[[-1, 0, 0], 0.97], [[1, 0, 0], 0.8], [[0, 1, 0], 1.1], [[0, -1, 0], 0.62], [[0, 0, 1], 0.78], [[0, 0, -1], 0.7]].map(([n, light]) => {
  const k = n.findIndex((v) => v); const [u, v] = [0, 1, 2].filter((i) => i !== k);
  return { n, light, corners: [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => { const c = [...n]; c[u] = a; c[v] = b; return c; }) };
});
const RATES = [16, 8, 5.5, 4.5]; // later layers answer a little later

/**
 * A small neural network reading a digit, live. It starts with examples written by itself;
 * draw on the pad and it reads yours.
 */
export default function DigitReader() {
  const root = useRef(null);
  const stage = useRef(null);
  const pad = useRef(null);
  const act = useRef({});
  const [seen, setSeen] = useState({ best: null, sure: 0, yours: false });

  useEffect(() => {
    const canvas = stage.current; const sheet = pad.current;
    const ctx = canvas.getContext('2d'); const ink = sheet.getContext('2d');
    const still = prefersReducedMotion();
    let W = 1; let H = 1; let dpr = 1; let colors; let raf = 0; let last = 0; let time = 0; let visible = false;
    let strokes = []; let result = read(toPixels([])); let empty = true; let yours = false; let pen = null; let lifted = 0; let rest = 0;
    let example = 0; let written = 0; let yaw = 0; let turned = 0; let pitch = 0; let want = { x: 0, y: 0 }; let drag = null; let told = '';
    const shown = LAYERS.map((l) => new Float32Array(l.length));

    const palette = () => {
      const s = getComputedStyle(root.current); const get = (n) => hex(s.getPropertyValue(n));
      const [bg, ink1, blue, warm, line] = ['--bg', '--ink', '--blue', '--flow-warm', '--line'].map(get);
      colors = { bg, ink: ink1, blue, warm, off: mix(line, bg, document.documentElement.dataset.theme === 'dark' ? 0.1 : 0.25) };
    };
    const tell = () => {
      const sure = Math.round(result.odds[result.best] * 100); const key = empty ? `-${yours}` : `${result.best} ${sure} ${yours}`;
      if (key !== told) { told = key; setSeen({ best: empty ? null : result.best, sure: Math.min(sure, 99), yours }); }
    };
    const think = () => { empty = !strokes.some((s) => s.length); result = read(toPixels(strokes)); tell(); };

    const drawPad = () => {
      const s = sheet.clientWidth; ink.setTransform(sheet.width / s, 0, 0, sheet.width / s, 0, 0); ink.clearRect(0, 0, s, s);
      ink.lineWidth = s * 0.085; ink.lineCap = ink.lineJoin = 'round'; ink.strokeStyle = css(colors.ink);
      strokes.forEach((st) => { if (!st.length) return; ink.beginPath(); st.forEach(([x, y], i) => (i ? ink.lineTo(x * s, y * s) : ink.moveTo(x * s, y * s))); ink.lineTo(st[st.length - 1][0] * s + 0.01, st[st.length - 1][1] * s); ink.stroke(); });
    };

    const draw = () => {
      const wide = W >= 900; const unit = wide ? Math.min(W * 0.0405, (H - 290) / 6.3) : Math.min(W / 14.6, H / 6.9);
      const [cx, cy] = wide ? [W * 0.695, 56 + (H - 290) / 2] : [W * 0.49, H * 0.5];
      const turn = 0.62 + yaw + (still ? 0 : Math.sin(time * 0.4) * 0.05); const tilt = 0.2 + pitch;
      const [c, s, ct, st] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
      const spin = ([x, y, z]) => { const a = x * c + z * s; const b = -x * s + z * c; return [a, y * ct - b * st, y * st + b * ct]; };
      const flat = ([x, y, z]) => { const k = 24 / (24 - z); return [cx + x * k * unit, cy - y * k * unit]; };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const spots = LAYERS.map((l) => l.map((cell) => flat(spin(cell.p))));

      // links: a faint web, then the ones that carried this answer, with signals running along them
      ctx.lineWidth = 1; ctx.strokeStyle = css(colors.ink, 1, 0.07); ctx.beginPath();
      for (let l = 0; l < 3; l += 1) spots[l].forEach((a, i) => { for (let k = 0; k < 3; k += 1) { const b = spots[l + 1][(i * 7 + k * 11) % spots[l + 1].length]; ctx.moveTo(...a); ctx.lineTo(...b); } });
      ctx.stroke();
      if (!empty) result.links.forEach((list, l) => {
        const on = shown[l + 1].reduce((m, v) => Math.max(m, v), 0);
        list.forEach(([i, j, v], n) => {
          const a = spots[l][i]; const b = spots[l + 1][j]; const heat = Math.abs(v) * on; const color = v > 0 ? colors.blue : colors.warm;
          ctx.strokeStyle = css(color, 1, 0.1 + heat * 0.55); ctx.lineWidth = 0.7 + heat * 1.5;
          ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
          if (!still && n < 26) { const t = (time * 0.55 + n * 0.381) % 1; ctx.fillStyle = css(color, 1, Math.sin(Math.PI * t) * on); ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 2.3, 0, 7); ctx.fill(); }
        });
      });

      // cells, far ones first
      const sides = FACES.filter((f) => spin(f.n)[2] > 0.02);
      CELLS.map((cell) => ({ ...cell, at: spin(cell.p) })).sort((p, q) => p.at[2] - q.at[2]).forEach(({ at, size, layer, i }) => {
        const v = clamp(shown[layer][i]); const won = layer === 3 && !empty && i === result.best;
        const base = mix(colors.off, won ? colors.warm : colors.blue, layer === 3 ? Math.sqrt(v) : v); const r = (size / 2) * (0.82 + v * 0.26);
        sides.forEach((f) => {
          ctx.fillStyle = ctx.strokeStyle = css(base, f.light); ctx.lineWidth = 0.5; ctx.beginPath();
          f.corners.forEach((q, k) => { const o = spin([q[0] * r * (layer ? 1 : 0.35), q[1] * r, q[2] * r]); const pt = flat(at.map((x, n) => x + o[n])); if (k) ctx.lineTo(...pt); else ctx.moveTo(...pt); });
          ctx.closePath(); ctx.fill(); ctx.stroke();
        });
      });

      // the ten answers
      const big = Math.max(13, unit * 0.42); ctx.textBaseline = 'middle';
      spots[3].forEach(([x, y], d) => {
        const v = clamp(shown[3][d]); const won = !empty && d === result.best && v > 0.3; const left = x + unit * 0.55;
        ctx.font = `${won ? 700 : 560} ${won ? big * 1.25 : big}px "Mona Sans", Arial, sans-serif`; ctx.fillStyle = css(colors.ink, 1, won ? 1 : 0.55); ctx.fillText(String(d), left, y);
        ctx.fillStyle = css(won ? colors.warm : colors.blue, 1, won ? 1 : 0.6); ctx.fillRect(left + big * 1.25, y - 2, v * unit * 1.5, 4);
      });
    };

    const begin = (n) => { example = n % EXAMPLES.length; written = 0; yours = false; strokes = []; rest = 0; think(); };
    const write = (amount) => { // the next stretch of an example, stroke by stroke
      const all = EXAMPLES[example]; const total = all.reduce((s, p) => s + p.length, 0); written = Math.min(total, written + amount);
      let left = Math.floor(written); strokes = all.map((p) => { const part = p.slice(0, Math.max(0, left)); left -= p.length; return part; }).filter((p) => p.length);
      return written >= total;
    };
    const settle = () => shown.forEach((l, k) => l.forEach((_, i) => { l[i] = empty ? 0 : result.layers[k][i]; }));
    const paint = () => { if (still) settle(); drawPad(); draw(); };

    const frame = (ms) => {
      raf = 0;
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; time += dt;
      if (!yours) {
        if (rest > 0) { rest -= dt; if (rest <= 0) begin(example + 1); } else { const was = Math.floor(written); const done = write(dt * 24); if (Math.floor(written) !== was) { think(); drawPad(); } if (done) rest = 3.2; }
      } else if (!pen && ms - lifted > 12000) begin(example + 1); // nobody is drawing: carry on
      shown.forEach((l, k) => { const f = 1 - Math.exp(-dt * RATES[k]); l.forEach((v, i) => { l[i] += ((empty ? 0 : result.layers[k][i]) - v) * f; }); });
      const k = 1 - Math.exp(-dt * 5); yaw += (turned + want.x * 0.1 - yaw) * k; pitch += (want.y * 0.07 - pitch) * k;
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };

    const spot = (e) => { const b = sheet.getBoundingClientRect(); return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)]; };
    const penDown = (e) => {
      e.preventDefault(); sheet.setPointerCapture(e.pointerId);
      if (!yours || e.timeStamp - lifted > 1600) strokes = []; // a pause means a new digit
      yours = true; pen = [spot(e)]; strokes = [...strokes, pen]; think(); paint();
    };
    const penMove = (e) => { if (!pen) return; (e.getCoalescedEvents?.() || [e]).forEach((p) => pen.push(spot(p))); think(); if (still) paint(); else drawPad(); };
    const penUp = (e) => { if (pen) lifted = e.timeStamp; pen = null; };
    const grab = (e) => { drag = { x: e.clientX, from: turned }; canvas.setPointerCapture(e.pointerId); };
    const drop = () => { drag = null; };
    const move = (e) => {
      if (drag) { turned = clamp(drag.from + (e.clientX - drag.x) * 0.005, -0.5, 0.55); if (still) { yaw = turned; draw(); } } else if (e.pointerType === 'mouse') want = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    act.current = {
      clear() { strokes = []; yours = true; lifted = performance.now(); think(); paint(); },
      next() { begin(example + 1); if (still) { write(999); think(); } paint(); },
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); sheet.width = sheet.height = Math.round(sheet.clientWidth * dpr); paint();
    };
    const theme = () => { palette(); paint(); };
    palette(); if (still) { write(999); think(); }
    const ro = new ResizeObserver(size); ro.observe(canvas); size();
    const io = watchVisible(canvas, (on) => { visible = on; if (visible && !raf && !still) raf = requestAnimationFrame(frame); });
    const on = [[sheet, 'pointerdown', penDown], [sheet, 'pointermove', penMove], [sheet, 'pointerup', penUp], [sheet, 'pointercancel', penUp], [canvas, 'pointerdown', grab], [canvas, 'pointerup', drop], [canvas, 'pointercancel', drop], [window, 'pointermove', move], [window, 'themechange', theme]];
    on.forEach(([el, type, fn]) => el.addEventListener(type, fn));
    return () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([el, type, fn]) => el.removeEventListener(type, fn)); };
  }, []);

  return (
    <div className="reader" ref={root}>
      <canvas className="reader__stage" ref={stage} aria-hidden="true" />
      <div className="reader__panel">
        <canvas className="reader__pad" ref={pad} role="img" aria-label="Drawing pad. Draw a digit from 0 to 9 with a mouse or finger." />
        <div className="reader__text">
          <p className="reader__answer" aria-live={seen.yours ? 'polite' : 'off'}>{seen.best === null ? 'Draw a digit' : <>I see {seen.best === 8 ? 'an' : 'a'} {seen.best} <span>{seen.sure}% sure</span></>}</p>
          <p>Draw a digit on the pad. A small neural network, trained for this page, reads it right here in your browser.</p>
          <div className="actions">
            <button className="btn btn--small btn--outline" type="button" onClick={() => act.current.clear()}>Clear</button>
            <button className="btn btn--small btn--outline" type="button" onClick={() => act.current.next()}>Show an example</button>
          </div>
        </div>
      </div>
    </div>
  );
}
