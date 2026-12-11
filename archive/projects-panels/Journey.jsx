import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { journey } from '../../data/experience';
import { createWorld, PINS } from '../../lib/islands';
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/motion';
import { scrollToTarget } from '../../lib/scroll';

const LAST = journey.length;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (v) => { const t = clamp((v - 0.2) / 0.6, 0, 1); return t * t * (3 - 2 * t); };

/** Everything I have done, as five islands. Scroll to fly between them, or pick one. */
export default function Journey() {
  const root = useRef(null);
  const holder = useRef(null);
  const target = useRef(0); // where the camera should be: 0 is the whole world, 1 to 5 the islands
  const redraw = useRef(() => {});
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState(false);
  const { hash } = useLocation();

  const show = useCallback((n) => { setStop(n); }, []);
  useEffect(() => { setOpen(false); }, [stop]);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const bars = root.current.querySelectorAll('.stops button');
    const move = ({ progress }) => {
      const u = progress * LAST; const i = Math.min(LAST - 1, Math.floor(u));
      target.current = i + ease(u - i); // rests at each island
      bars.forEach((b, n) => b.style.setProperty('--fill', clamp(u - n, 0, 1)));
      show(Math.round(target.current));
    };
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: move, onRefresh: move });
  }, { scope: root });

  const go = useCallback((n) => {
    if (!prefersReducedMotion()) { scrollToTarget(root.current.querySelector(`[data-stop="${n}"]`)); return; }
    target.current = n; show(n);
    root.current.querySelectorAll('.stops button').forEach((b, i) => b.style.setProperty('--fill', i < n ? 1 : 0));
    redraw.current();
  }, [show]);

  useEffect(() => {
    const el = root.current;
    const canvas = document.createElement('canvas');
    holder.current.append(canvas);
    let world = null;
    try { world = createWorld(canvas); } catch (e) { console.warn('3D view unavailable:', e.message); }
    if (!world) { canvas.remove(); return undefined; }
    const still = prefersReducedMotion();
    const marks = [...el.querySelectorAll('.mark')].map((node) => {
      const i = Number(node.dataset.island);
      return { node, i, pin: PINS[journey[i].id][node.dataset.pin], text: node.firstChild };
    });
    const isles = [...el.querySelectorAll('.isle')];
    let raf = 0; let last = 0; let time = 6; let visible = false;
    let at = target.current; let night = 0; let swing = 0; let want = 0; let lean = 0; let drag = null;

    // a wrapped label is as wide as its limit; pull it in to its longest line
    const fit = () => marks.forEach(({ text }) => {
      text.style.width = '';
      const range = document.createRange(); range.selectNodeContents(text);
      const css = getComputedStyle(text);
      const width = range.getBoundingClientRect().width;
      if (width) text.style.width = `${Math.ceil(width + parseFloat(css.paddingLeft) * 2) + 1}px`;
    });

    const draw = () => {
      world.draw({ time, at, swing, night });
      const w = canvas.clientWidth;
      if (at < 0.9) isles.forEach((node, i) => {
        const [x, y] = world.project(i, [0, i ? 6.6 : 8.6, 0]); const half = node.offsetWidth / 2 + 10;
        node.style.transform = `translate(${clamp(x, half, w - half)}px, ${y}px) translate(-50%, -100%)`;
      });
      marks.forEach((m) => {
        if (Math.abs(at - m.i - 1) > 0.6) return;
        const [x, y] = world.project(m.i, m.pin);
        m.node.style.transform = `translate(${x}px, ${y}px)`;
        const half = m.text.offsetWidth / 2; // keep the label on screen while its dot stays put
        m.text.style.setProperty('--shift', `${clamp(x, half + 12, w - half - 12) - x - half}px`);
      });
    };
    const frame = (ms) => {
      raf = 0;
      const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; time += dt;
      at += (target.current - at) * (1 - Math.exp(-dt * 6));
      if (!drag) want *= Math.exp(-dt * 0.9);
      swing += (want + lean - swing) * (1 - Math.exp(-dt * 6));
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };
    redraw.current = () => { if (still) { at = target.current; draw(); } };

    const theme = () => { night = document.documentElement.dataset.theme === 'dark' ? 1 : 0; draw(); };
    const down = (e) => { drag = { x: e.clientX, from: want }; canvas.setPointerCapture(e.pointerId); };
    const up = () => { drag = null; };
    const onMove = (e) => {
      if (drag) {
        want = clamp(drag.from - (e.clientX - drag.x) * 0.006, -1.1, 1.1);
        if (still) { swing = want; draw(); }
      } else if (e.pointerType === 'mouse') lean = -(e.clientX / window.innerWidth - 0.5) * 0.16;
    };
    const ro = new ResizeObserver(() => { world.resize(); fit(); draw(); });
    document.fonts?.ready.then(() => { fit(); draw(); });
    world.resize(); theme(); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !still) raf = requestAnimationFrame(frame); });
    io.observe(canvas);
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('themechange', theme);
    return () => {
      visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); redraw.current = () => {};
      window.removeEventListener('pointermove', onMove); window.removeEventListener('themechange', theme);
      world.destroy(); canvas.remove();
    };
  }, []);

  // with reduced motion there is no scrolling, so a link such as /experience#climitra picks the island itself
  useEffect(() => {
    const n = journey.findIndex((j) => `#${j.id}` === hash) + 1;
    if (n && prefersReducedMotion()) go(n);
  }, [hash, go]);

  return (
    <section className="world" ref={root} aria-label="Experience">
      <span data-stop="0" className="world__anchor" style={{ '--i': 0 }} />
      {journey.map((j, i) => <span key={j.id} id={j.id} data-stop={i + 1} className="world__anchor" style={{ '--i': i + 1 }} />)}
      <div className="world__view">
        <div className="world__canvas" ref={holder} aria-hidden="true" />

        {/* short labels pinned to the models; the same facts are in each chapter's text */}
        <div aria-hidden="true">
          {journey.map((j, i) => j.marks.map(([pin, text], n) => {
            const lift = PINS[j.id][pin][3];
            return (
              <p key={j.id + pin} data-island={i} data-pin={pin} className={`mark mark--${lift < 0 ? 'down' : 'up'}${stop === i + 1 ? ' is-on' : ''}`} style={{ '--stem': `${Math.abs(lift)}px`, '--i': n }}>
                <span>{text}</span>
              </p>
            );
          }))}
        </div>

        <div className="world__text wrap">
          <div className={`chapter${stop === 0 ? ' is-on' : ''}`}>
            <h1>Experience</h1>
            <p className="chapter__role">Five islands, one for each chapter so far. Scroll to fly through them, or pick one.</p>
          </div>
          {journey.map((j, i) => {
            const on = stop === i + 1; const full = on && open;
            return (
              <article key={j.id} className={`chapter${on ? ' is-on' : ''}${full ? ' is-open' : ''}`} {...(full ? { 'data-lenis-prevent': '' } : {})}>
                {j.when && <p className="chapter__when">{j.when}</p>}
                <h2>{j.org}</h2>
                <p className="chapter__role">{j.role}</p>
                {full ? (
                  <div className="chapter__more">
                    {j.place && <p>{j.place}</p>}
                    <ul className="points">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    {j.tags.length > 0 && <p className="tags">Skills used: {j.tags.join(', ')}</p>}
                  </div>
                ) : <p className="chapter__summary">{j.summary}</p>}
                <ul className="chapter__marks">{j.marks.map(([pin, text]) => <li key={pin}>{text}</li>)}</ul>
                {j.points.length > 0 && (
                  <button type="button" className="btn btn--light btn--small" aria-expanded={full} onClick={() => setOpen(!full)}>{full ? 'Show less' : 'Read the full details'}</button>
                )}
              </article>
            );
          })}
        </div>

        {journey.map((j, i) => <button key={j.id} type="button" tabIndex={-1} aria-hidden="true" className={`isle${stop === 0 ? ' is-on' : ''}`} onClick={() => go(i + 1)}>{j.short}</button>)}

        <nav className="stops" aria-label="Chapters">
          <ol className="wrap">
            {journey.map((j, i) => <li key={j.id}><button type="button" aria-current={stop === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}><span>{j.short}</span></button></li>)}
          </ol>
        </nav>
      </div>
    </section>
  );
}
