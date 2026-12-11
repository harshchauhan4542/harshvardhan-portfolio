import { useEffect, useRef } from 'react';
import { createParticles } from '../../lib/particles';
import { createPace } from '../../lib/pace';
import { prefersReducedMotion } from '../../lib/motion';
import { watchVisible } from '../../lib/visible';

const INTRO = 2.2; // seconds for the first shape to gather out of the wind

/**
 * A canvas of particles that forms `shapes` one after another.
 * `progress` is a ref holding how far through the list to be (0 = first shape).
 */
export default function ParticleStage({ shapes, progress, spot = 'hero' }) {
  const ref = useRef(null);
  const key = shapes.join();

  useEffect(() => {
    const canvas = document.createElement('canvas'); // a fresh one each time: a lost WebGL context cannot be reused
    ref.current.append(canvas);
    const still = prefersReducedMotion();
    const small = window.innerWidth < 900;
    const words = spot === 'hero' ? ref.current.nextElementSibling : null; // as tall as the part of the screen that shows
    let seen = Infinity;
    const place = (W, H) => (W < 900 && H > W * 0.7
      ? { x: W * 0.5, y: H * (spot === 'hero' ? 0.29 : 0.32), unit: Math.min(W * 0.27, H * 0.2) }
      : { x: W * (W > 1600 ? 0.75 : 0.72), y: H * (spot === 'hero' ? 0.5 : 0.54), unit: Math.min(W * 0.155, H * (spot === 'hero' ? 0.36 : 0.4)) });
    const layout = (W, H) => place(W, Math.min(H, seen));
    let stage = null;
    try { stage = createParticles(canvas, ['cloud', ...key.split(',')], { count: small ? 11000 : 34000, layout }); } catch (e) { console.warn('Particles unavailable:', e.message); }
    if (!stage) { canvas.remove(); return undefined; }

    const s = { at: still ? 1 : 0, lookX: 0, lookY: 0, mouseX: -999, mouseY: -999 };
    const want = { x: 0, y: 0 };
    let raf = 0; let last = 0; let time = 0; let visible = true;
    const draw = () => stage.draw(time, s);
    const pace = createPace(stage.setDetail.bind(stage));
    const frame = (ms) => {
      raf = 0; pace(ms);
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; time += dt;
      const intro = Math.min(1, time / INTRO);
      const goal = 1 + (progress?.current || 0);
      s.at = intro < 1 && goal === 1 ? 1 - (1 - intro) ** 3 : s.at + (goal - s.at) * (1 - Math.exp(-dt * 9));
      const k = 1 - Math.exp(-dt * 3.5);
      s.lookX += (want.x - s.lookX) * k; s.lookY += (want.y - s.lookY) * k;
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !still) raf = requestAnimationFrame(frame); };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = canvas.getBoundingClientRect();
      s.mouseX = e.clientX - b.left; s.mouseY = e.clientY - b.top;
      want.x = (e.clientX / window.innerWidth) * 2 - 1; want.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const ro = new ResizeObserver((entries) => {
      if (words) seen = words.offsetHeight;
      if (entries.some((e) => e.target === canvas)) stage.resize();
      draw();
    });
    ro.observe(canvas); if (words) ro.observe(words);
    const io = watchVisible(canvas, (on) => { visible = on; if (visible) start(); });
    if (!still) window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      stage.destroy(); canvas.remove();
    };
  }, [key, progress, spot]);

  return <div className="stage" ref={ref} aria-hidden="true" />;
}
