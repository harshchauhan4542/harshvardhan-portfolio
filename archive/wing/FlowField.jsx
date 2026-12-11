import { useEffect, useRef, useState } from 'react';
import { CHORD, liftCoefficient, traceStreamlines, wingOutline } from '../../lib/flow';
import { prefersReducedMotion } from '../../lib/motion';
import { watchVisible } from '../../lib/visible';

const MIN = -4; const MAX = 14; const REST = 6;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Pulses of "smoke" leave the left edge together every PERIOD, so you can see
// the air above the wing overtake the air below it.
const PERIOD = 1.3; const PULSE = 0.2; const SPEED = 0.62;
const BUCKETS = 11; // colour steps from high pressure (cool) to low (warm)

const hex = (s) => [1, 3, 5].map((i) => parseInt(s.trim().slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function readPalette() {
  const css = getComputedStyle(document.documentElement);
  const get = (n) => hex(css.getPropertyValue(n));
  const still = get('--flow-still'); const warm = get('--flow-warm'); const cool = get('--flow-cool');
  const ramp = Array.from({ length: BUCKETS }, (_, i) => {
    const s = (i / (BUCKETS - 1)) * 2 - 1;
    return `rgb(${mix(still, s > 0 ? warm : cool, Math.abs(s) ** 0.8).join()})`;
  });
  return { ramp, wing: css.getPropertyValue('--flow-wing').trim() };
}

const bucket = (cp) => {
  const s = cp < 0 ? Math.min(1, -cp / 1.5) : -Math.min(1, cp / 0.55);
  return Math.round(((s + 1) / 2) * (BUCKETS - 1));
};

/** Live airflow around a wing. Move the pointer, or the slider, to tilt the wing. */
export default function FlowField() {
  const canvasRef = useRef(null);
  const target = useRef(REST);
  const [angle, setAngle] = useState(REST);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas.closest('[data-flow-host]');
    const ctx = canvas.getContext('2d');
    const base = document.createElement('canvas');
    const still = prefersReducedMotion();
    let W = 0; let H = 0; let dpr = 1; let view; let lines = []; let palette = readPalette();
    let now = still ? REST : -2; let drawn = null; let shown = null;
    let raf = 0; let last = 0; let time = 0; let visible = true;

    const toX = (x) => view.cx + x * view.s;
    const toY = (y) => view.cy - y * view.s;

    const resize = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = base.width = Math.round(W * dpr);
      canvas.height = base.height = Math.round(H * dpr);
      const small = W < 900;
      const s = (small ? Math.min(W * 0.66, 420) : Math.min(W * 0.4, 640)) / CHORD;
      view = { s, cx: W * (small ? 0.52 : 0.715), cy: H * (small ? 0.5 : 0.56), gap: small ? 15 : 19 };
      drawn = null;
    };

    const strokeBuckets = (c, width, keep) => {
      const paths = palette.ramp.map(() => new Path2D());
      for (const l of lines) {
        for (let k = 0; k + 7 < l.length; k += 4) {
          if (keep && !keep(l[k + 2])) continue;
          const p = paths[bucket(l[k + 3])];
          p.moveTo(toX(l[k]), toY(l[k + 1])); p.lineTo(toX(l[k + 4]), toY(l[k + 5]));
        }
      }
      c.lineWidth = width; c.lineCap = 'round';
      paths.forEach((p, i) => { c.strokeStyle = palette.ramp[i]; c.stroke(p); });
    };

    // The streamlines only change when the wing moves, so they are cached.
    const drawBase = () => {
      const { s, cx, cy, gap } = view;
      const pad = 90 / s;
      const box = { x0: -cx / s - 0.1, x1: (W - cx) / s + 0.1, y0: -(H - cy) / s - pad, y1: cy / s + pad };
      lines = traceStreamlines(rad(now), box, Math.round(((box.y1 - box.y0) * s) / gap), 7 / s);
      const c = base.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.globalAlpha = 0.6; strokeBuckets(c, 1); c.globalAlpha = 1;
      drawn = now;
    };

    const draw = () => {
      if (!W || !H) return;
      if (drawn === null || Math.abs(drawn - now) > 0.015) drawBase();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!still) strokeBuckets(ctx, 2.6, (t) => (((time - t) % PERIOD) + PERIOD) % PERIOD < PULSE);
      ctx.beginPath();
      wingOutline(rad(now)).forEach(([x, y], i) => (i ? ctx.lineTo(toX(x), toY(y)) : ctx.moveTo(toX(x), toY(y))));
      ctx.closePath(); ctx.fillStyle = palette.wing; ctx.fill();
      const label = Math.round(now * 10) / 10;
      if (label !== shown) { shown = label; setAngle(label); }
    };

    const frame = (ms) => {
      raf = 0;
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
      time += dt * SPEED;
      now += (target.current - now) * (1 - Math.exp(-dt * 4.5));
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !still) raf = requestAnimationFrame(frame); };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || still || e.target.closest('.flow__panel')) return;
      const r = canvas.getBoundingClientRect();
      const up = 1 - clamp((e.clientY - r.top) / r.height, 0, 1);
      target.current = MIN + up * (MAX - MIN);
    };
    const onTheme = () => { palette = readPalette(); drawn = null; if (still) draw(); };
    const onSlide = () => { if (still) { now = target.current; draw(); } };

    const ro = new ResizeObserver(() => { resize(); draw(); });
    ro.observe(canvas);
    const io = watchVisible(canvas, (on) => { visible = on; if (visible) start(); });
    host.addEventListener('pointermove', onMove);
    canvas.addEventListener('slide', onSlide);
    window.addEventListener('themechange', onTheme);
    return () => {
      cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect();
      host.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('slide', onSlide);
      window.removeEventListener('themechange', onTheme);
    };
  }, []);

  const slide = (e) => {
    target.current = Number(e.target.value);
    canvasRef.current.dispatchEvent(new Event('slide'));
  };

  return (
    <div className="flow">
      <canvas className="flow__canvas" ref={canvasRef} aria-hidden="true" />
      <div className="flow__panel">
        <label className="flow__label" htmlFor="wing-angle">Tilt the wing</label>
        <input id="wing-angle" type="range" min={MIN} max={MAX} step="0.1" value={angle} onChange={slide} aria-valuetext={`${angle} degrees`} />
        <dl className="flow__read">
          <div><dt>Angle</dt><dd>{angle.toFixed(1)}°</dd></div>
          <div><dt>Lift coefficient</dt><dd>{liftCoefficient(rad(angle)).toFixed(2)}</dd></div>
        </dl>
        <p className="flow__note">Ideal airflow, solved live in your browser. Warm is low pressure, blue is high.</p>
      </div>
    </div>
  );
}
