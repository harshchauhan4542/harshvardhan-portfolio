import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { watchVisible } from '../../lib/visible';

/** A huge word whose letters widen and thicken near the pointer, or in a slow wave on touch screens. */
export default function WindName({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const el = ref.current; const letters = [...el.children]; const n = letters.length;
    const hover = window.matchMedia('(hover: hover)').matches;
    const now = letters.map(() => 0);
    let raf = 0; let at = null; let visible = false; let t0 = 0;
    const frame = (ms) => {
      raf = 0;
      t0 = t0 || ms;
      const wave = ((ms - t0) / 1000) * 0.22;
      let total = 0;
      const want = letters.map((_, i) => {
        const p = (i + 0.5) / n;
        const c = at ?? ((wave % 1.6) - 0.3); // nobody pointing: a gust passes through
        return Math.exp(-(((p - c) / 0.14) ** 2));
      });
      want.forEach((w, i) => { now[i] += (w - now[i]) * 0.12; total += now[i]; });
      letters.forEach((l, i) => {
        l.style.fontVariationSettings = `"wdth" ${(80 + now[i] * 45).toFixed(1)}, "wght" ${Math.round(420 + now[i] * 480)}`;
      });
      if (visible && total >= 0) raf = requestAnimationFrame(frame);
    };
    const onMove = (e) => { const r = el.getBoundingClientRect(); at = (e.clientX - r.left) / r.width; };
    const onLeave = () => { at = null; t0 = 0; };
    const io = watchVisible(el, (on) => { visible = on; if (visible && !raf) raf = requestAnimationFrame(frame); });
    if (hover) { el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave); }
    return () => { visible = false; cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); };
  }, [text]);
  return <div className="wind-name" ref={ref} aria-hidden="true">{[...text].map((c, i) => <span key={i}>{c}</span>)}</div>;
}
