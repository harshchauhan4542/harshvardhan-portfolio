import { useEffect, useRef, useState } from 'react';
import { concepts } from '../../../data/websites';
import { prefersReducedMotion } from '../../../lib/motion';

const STEP_MS = 4500;

/**
 * One concept site at a time in a browser and phone frame. Pick a field, or let
 * it cycle on its own (it pauses while you hover or focus it).
 */
export default function Showcase() {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef(null);
  const c = concepts[i];
  const auto = visible && !hover && !prefersReducedMotion();

  useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => setI((n) => (n + 1) % concepts.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, auto]);

  // only cycle while the showcase is on screen
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure
      className={`show${auto ? ' is-playing' : ''}`}
      ref={root}
      data-hero-fade
      style={{ '--show-ms': `${STEP_MS}ms` }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="show__fields" role="group" aria-label="Show a concept website by field">
        {concepts.map((x, n) => (
          <button key={x.name} type="button" className="show__field" aria-pressed={n === i} onClick={() => setI(n)}>
            {x.field}
          </button>
        ))}
      </div>

      <a className="show__stage" href={c.url} target="_blank" rel="noopener" aria-label={`Open the ${c.name} demo`}>
        <div className="show__browser">
          <div className="show__bar"><i /><i /><i /><span className="show__url">{c.name.toLowerCase().replace(/[^a-z]+/g, '')}.in</span></div>
          <div className="show__screen">
            {concepts.map((x, n) => (
              <img
                key={x.image}
                className={n === i ? 'is-on' : ''}
                src={`/assets/work/${x.image}.webp`}
                alt={n === i ? `${x.name} concept website on desktop` : ''}
                width="1440" height="900"
                loading={n === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))}
          </div>
        </div>
        <span className="show__phone">
          {concepts.map((x, n) => (
            <img
              key={x.image}
              className={n === i ? 'is-on' : ''}
              src={`/assets/work/${x.image}-mobile.webp`}
              alt=""
              width="585" height="1266"
              loading={n === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))}
        </span>
      </a>

      <figcaption className="show__meta">
        <span className="show__name">{c.name}<span>{c.type}</span></span>
        <a className="link" href={c.url} target="_blank" rel="noopener">Open the live demo</a>
      </figcaption>
      <div className="show__progress" aria-hidden="true"><i key={`${i}-${auto}`} /></div>
    </figure>
  );
}
