import { useEffect, useMemo, useRef } from 'react';
import { cavernLayers } from '../../lib/scene';
import { useIsSmall } from '../../hooks/useMediaQuery';
import { prefersReducedMotion } from '../../lib/motion';
import { usePauseOffscreen } from './EnvSection';

/**
 * Layered glowing cavern behind a page header. Layers drift at different
 * depths with the mouse and with scrolling.
 */
export default function CavernScene({ seed = 7, light, shade = 'left' }) {
  const small = useIsSmall();
  const layers = useMemo(() => cavernLayers({ seed, small, light }), [seed, small, light]);
  const root = useRef(null);
  usePauseOffscreen(root);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const els = Array.from(root.current.querySelectorAll('.hk-layer'));
    let tmx = 0; let tmy = 0; let cmx = 0; let cmy = 0; let raf = 0;
    const onMove = (e) => {
      tmx = e.clientX / window.innerWidth - 0.5;
      tmy = e.clientY / window.innerHeight - 0.5;
    };
    const fine = window.matchMedia('(hover: hover)').matches;
    if (fine) window.addEventListener('mousemove', onMove, { passive: true });
    const tick = () => {
      cmx += (tmx - cmx) * 0.05;
      cmy += (tmy - cmy) * 0.05;
      const host = root.current?.parentElement;
      const h = host ? host.offsetHeight : window.innerHeight;
      const sy = Math.min(window.scrollY, h);
      if (window.scrollY < h + 200) {
        els.forEach((el) => {
          const d = Number(el.dataset.depth);
          el.style.transform = `translate3d(${(-cmx * d * 60).toFixed(1)}px,${(-cmy * d * 30 + sy * d * 0.5).toFixed(1)}px,0)`;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, [layers]);

  return (
    <div className={`hk-scene hk-scene--shade-${shade}`} ref={root} aria-hidden="true">
      {layers.map((l, i) => (
        <div className="hk-layer" data-depth={l.depth} key={i}>
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: l.svg }} />
        </div>
      ))}
      <div className="hk-scene__shade" />
    </div>
  );
}
