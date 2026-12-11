import { useEffect, useRef } from 'react';
import { profile } from '../../data/profile';
import { createFlight } from '../../lib/flight';
import { createPace } from '../../lib/pace';
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/motion';
import { watchVisible } from '../../lib/visible';

const clamp = (v) => Math.min(1, Math.max(0, v));

/**
 * What I care about, as a flight from night into morning. Scrolling moves the
 * sun and the plane; the last frame is clear sky, which the next section continues.
 */
export default function Sunrise() {
  const root = useRef(null);
  const holder = useRef(null);
  const progress = useRef(0);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const lines = [...root.current.querySelectorAll('.dawn__line')];
    const span = 0.8 / lines.length; // the rest is the climb, with nothing to read
    const show = (p) => {
      progress.current = p;
      lines.forEach((el, i) => {
        const d = (p - (i + 0.5) * span - 0.01) / span; // -0.5 arriving, 0 centred, 0.5 gone
        const o = clamp((0.5 - Math.abs(d)) / 0.16);
        el.style.opacity = o;
        el.style.visibility = o ? 'visible' : 'hidden';
        // from far ahead, past the window
        el.style.transform = `translate3d(0, ${d < 0 ? -d * 60 : -d * 50}px, 0) scale(${d < 0 ? 1 + d * 0.5 : 1 + d * d * 2.2})`;
      });
    };
    show(0);
    ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => show(s.progress), onRefresh: (s) => show(s.progress),
    });
  }, { scope: root });

  useEffect(() => {
    const canvas = document.createElement('canvas');
    holder.current.append(canvas);
    let scene = null;
    try { scene = createFlight(canvas, { small: window.innerWidth < 900 }); } catch (e) { console.warn('Flight unavailable:', e.message); }
    if (!scene) { canvas.remove(); return undefined; }
    const still = prefersReducedMotion();
    let raf = 0; let last = 0; let time = 20; let visible = false;
    let at = still ? 0.6 : 0; let steer = 0; let want = 0;
    const draw = () => scene.draw(time, at, steer);
    const pace = createPace(scene.setDetail.bind(scene));
    const frame = (ms) => {
      raf = 0; pace(ms);
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; time += dt;
      at += (progress.current - at) * (1 - Math.exp(-dt * 7));
      steer += (want - steer) * (1 - Math.exp(-dt * 2.2));
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };
    const theme = () => { scene.setEnd(getComputedStyle(document.documentElement).getPropertyValue('--sky').trim()); draw(); };
    const onMove = (e) => { if (e.pointerType === 'mouse') want = (e.clientX / window.innerWidth) * 2 - 1; };
    const ro = new ResizeObserver(() => { scene.resize(); draw(); });
    theme(); ro.observe(canvas);
    const io = watchVisible(canvas, (on) => { visible = on; if (visible && !raf && !still) raf = requestAnimationFrame(frame); });
    if (!still) window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('themechange', theme);
    return () => {
      visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove); window.removeEventListener('themechange', theme);
      scene.destroy(); canvas.remove();
    };
  }, []);

  return (
    <section className="dawn" ref={root} aria-label="What I care about">
      <div className="dawn__view">
        <div className="dawn__sky" ref={holder} aria-hidden="true" />
        <div className="dawn__lines">
          {profile.beliefs.map((b) => <p className="dawn__line" key={b}>{b}</p>)}
        </div>
      </div>
    </section>
  );
}
