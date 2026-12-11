import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { createPace } from '../../lib/pace';
import { createWorld } from '../../lib/world';
import { followScroll, useGSAP, prefersReducedMotion } from '../../lib/motion';
import { scrollToTarget } from '../../lib/scroll';
import { watchVisible } from '../../lib/visible';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (v) => { const t = clamp((v - 0.2) / 0.6, 0, 1); return t * t * (3 - 2 * t); };

/** Sets measured results (2,000+, 40%, 118M, 50 ms) in bold so a board can be skimmed. */
const RESULT = /((?<!\w)\d[\d,.]*(?:[KM]\+|[KM]\b|\+|%\+?| ms\b))/;
const skim = (text) => text.split(RESULT).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

/**
 * A 3D world with one place per chapter. Scroll to fly between them, or pick one.
 * Every place has a notice board with the whole story, and short labels pinned to its models.
 * chapters: [{ id, short, when, org, role, place, summary, points, tags, marks }]
 */
export default function World({ title, scene, chapters, id, className = '', children }) {
  const last = chapters.length;
  const root = useRef(null);
  const holder = useRef(null);
  const target = useRef(0); // where the camera should be: 0 is the whole world, then one stop per chapter
  const redraw = useRef(() => {});
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState(false); // small screens: the full text is one tap away
  const { hash } = useLocation();

  useEffect(() => { setOpen(false); }, [stop]);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const bars = root.current.querySelectorAll('.stops button');
    const move = ({ progress }) => {
      const u = progress * last; const i = Math.min(last - 1, Math.floor(u));
      target.current = i + ease(u - i); // rests at each place
      bars.forEach((b, n) => b.style.setProperty('--fill', clamp(u - n, 0, 1)));
      setStop(Math.round(target.current));
    };
    followScroll(root.current, root.current.querySelector('.world__view'), move);
  }, { scope: root });

  const go = useCallback((n) => {
    if (!prefersReducedMotion()) { scrollToTarget(root.current.querySelector(`[data-stop="${n}"]`)); return; }
    target.current = n; setStop(n);
    root.current.querySelectorAll('.stops button').forEach((b, i) => b.style.setProperty('--fill', i < n ? 1 : 0));
    redraw.current();
  }, []);

  useEffect(() => {
    const el = root.current;
    const canvas = document.createElement('canvas');
    holder.current.append(canvas);
    let world = null;
    try { world = createWorld(canvas, scene); } catch (e) { console.warn('3D view unavailable:', e.message); }
    if (!world) { canvas.remove(); return undefined; }
    const still = prefersReducedMotion();
    const marks = [...el.querySelectorAll('.mark')].map((node) => {
      const i = Number(node.dataset.place);
      return { node, i, pin: scene.pins[chapters[i].id][node.dataset.pin], text: node.firstChild };
    });
    const front = el.querySelector('.world__seen'); // the part of the view that is on screen
    const signs = [...el.querySelectorAll('.sign')];
    const boards = [...el.querySelectorAll('.board')].map((node) => ({ node, w: 0, h: 0 }));
    let raf = 0; let prev = 0; let time = 6; let visible = false;
    let at = target.current; let dark = false; let swing = 0; let want = 0; let lean = 0; let drag = null;

    /** Sizes labels to their text, and each board to the space beside its scene. */
    const layout = () => {
      world.resize(front.offsetHeight);
      marks.forEach(({ text }) => {
        text.style.width = '';
        const range = document.createRange(); range.selectNodeContents(text);
        const { width } = range.getBoundingClientRect();
        if (width) text.style.width = `${Math.ceil(width + parseFloat(getComputedStyle(text).paddingLeft) * 2) + 1}px`;
      });
      boards.forEach(({ node }) => { node.style.cssText = ''; });
      if (world.isFlat()) { world.setBoards([]); return; }
      const W = canvas.clientWidth; const H = front.offsetHeight;
      const left = clamp(W * 0.048, 34, 130); const room = { w: W * 0.375, h: H - 196 };
      world.setBoards(boards.map((b) => {
        let best = 0;
        for (let w = 440; w <= 720; w += 40) { // the width at which the text ends up largest
          b.node.style.width = `${w}px`;
          const h = b.node.offsetHeight; const k = Math.min(room.w / w, room.h / h, 1.3);
          if (k > best + 0.01) { best = k; b.w = w; b.h = h; }
        }
        b.node.style.width = `${b.w}px`;
        const [w, h] = [b.w * best, b.h * best];
        return { x: left, y: 92 + (room.h - h) / 2, w, h };
      }));
    };

    const draw = () => {
      world.draw({ time, at, swing, dark });
      const w = canvas.clientWidth;
      if (at < 0.9) signs.forEach((node, i) => {
        const [x, y] = world.project(i, [0, scene.places[i].top, 0]); const half = node.offsetWidth / 2 + 10;
        node.style.transform = `translate(${clamp(x, half, w - half)}px, ${Math.max(y, 62 + node.offsetHeight)}px) translate(-50%, -100%)`; // clear of the menu
      });
      marks.forEach((m) => {
        if (Math.abs(at - m.i - 1) > 0.6) return;
        const [x, y] = world.project(m.i, m.pin);
        m.node.style.transform = `translate(${x}px, ${y}px)`;
        const half = m.text.offsetWidth / 2; // keep the label on screen while its dot stays put
        m.text.style.setProperty('--shift', `${clamp(x, half + 12, w - half - 12) - x - half}px`);
      });
      if (!world.isFlat()) boards.forEach((b, n) => {
        const { show, transform } = world.board(n, b.w, b.h);
        b.node.style.visibility = show ? 'visible' : 'hidden';
        if (show) b.node.style.transform = transform;
      });
    };
    const pace = createPace(world.setDetail);
    const frame = (ms) => {
      raf = 0; pace(ms);
      const dt = Math.min(0.05, (ms - prev) / 1000 || 0); prev = ms; time += dt;
      at += (target.current - at) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target.current - at) < 0.0005) at = target.current;
      if (!drag) want *= Math.exp(-dt * 0.9);
      swing += (want + lean - swing) * (1 - Math.exp(-dt * 6));
      draw();
      if (visible) raf = requestAnimationFrame(frame);
    };
    redraw.current = () => { if (still) { at = target.current; draw(); } };

    const theme = () => { dark = document.documentElement.dataset.theme === 'dark'; draw(); };
    const down = (e) => { drag = { x: e.clientX, from: want }; canvas.setPointerCapture(e.pointerId); };
    const up = () => { drag = null; };
    const onMove = (e) => {
      if (drag) {
        want = clamp(drag.from - (e.clientX - drag.x) * 0.006, -1.1, 1.1);
        if (still) { swing = want; draw(); }
      } else if (e.pointerType === 'mouse') lean = -(e.clientX / window.innerWidth - 0.5) * 0.05;
    };
    const fit = () => { layout(); draw(); };
    const ro = new ResizeObserver((entries) => { // a browser bar sliding away only changes the height on screen
      if (world.isFlat() && entries.every((e) => e.target === front)) { world.resize(front.offsetHeight); draw(); } else fit();
    });
    layout(); theme(); ro.observe(canvas); ro.observe(front);
    document.fonts?.ready.then(() => { if (canvas.isConnected) fit(); });
    const io = watchVisible(canvas, (on) => { visible = on; if (visible && !raf && !still) raf = requestAnimationFrame(frame); });
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('themechange', theme);
    return () => {
      visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); redraw.current = () => {};
      window.removeEventListener('pointermove', onMove); window.removeEventListener('themechange', theme);
      world.destroy(); canvas.remove();
    };
  }, [scene, chapters]);

  // with reduced motion there is no scrolling, so a link such as /experience#climitra picks the place itself
  useEffect(() => {
    const n = chapters.findIndex((c) => `#${c.id}` === hash) + 1;
    if (n && prefersReducedMotion()) go(n);
  }, [hash, go, chapters]);

  return (
    <section className={`world ${className}`} id={id} ref={root} aria-label={title} style={{ '--n': last }}>
      <span data-stop="0" className="world__anchor" style={{ '--i': 0 }} />
      {chapters.map((c, i) => <span key={c.id} id={c.id} data-stop={i + 1} className="world__anchor" style={{ '--i': i + 1 }} />)}
      <div className="world__view">
        <div className="world__canvas" ref={holder} aria-hidden="true" />

        <div className="world__seen">
          {/* short labels pinned to the models; the same facts are on each board */}
          <div aria-hidden="true">
            {chapters.map((c, i) => c.marks.map(([pin, text], n) => {
              const lift = scene.pins[c.id][pin][3];
              return (
                <p key={c.id + pin} data-place={i} data-pin={pin} className={`mark mark--${lift < 0 ? 'down' : 'up'}${stop === i + 1 ? ' is-on' : ''}`} style={{ '--stem': `${Math.abs(lift)}px`, '--i': n }}>
                  <span>{text}</span>
                </p>
              );
            }))}
          </div>

          <div className={`world__intro wrap${stop === 0 ? ' is-on' : ''}`}>
            <div><h1>{title}</h1>{children}</div>
          </div>

          {chapters.map((c, i) => {
            const on = stop === i + 1; const full = on && open;
            return (
              <article key={c.id} className={`board${on ? ' is-on' : ''}${full ? ' is-open' : ''}`} {...(full ? { 'data-lenis-prevent': '' } : {})}>
                <header>
                  {c.when && <p className="board__when">{c.when}</p>}
                  <h2>{c.org}</h2>
                  <p className="board__role">{c.role}</p>
                </header>
                <div className="board__full">
                  {c.place && <p className="board__place">{c.place}</p>}
                  {c.points.length > 0 ? <ul className="points">{c.points.map((p) => <li key={p}>{skim(p)}</li>)}</ul> : <p>{c.summary}</p>}
                  {c.tags.length > 0 && <p className="tags">Skills used: {c.tags.join(', ')}</p>}
                </div>
                <ul className="board__marks">{c.marks.map(([pin, text]) => <li key={pin}>{text}</li>)}</ul>
                {c.points.length > 0 && <button type="button" className="btn btn--small" aria-expanded={full} onClick={() => setOpen(!full)}>{full ? 'Show less' : 'Read the full board'}</button>}
              </article>
            );
          })}

          {chapters.map((c, i) => <button key={c.id} type="button" tabIndex={-1} aria-hidden="true" className={`sign${stop === 0 ? ' is-on' : ''}`} onClick={() => go(i + 1)}>{c.short}</button>)}

          <nav className="stops" aria-label={`${title}: jump to`}>
            <ol className="wrap">
              {chapters.map((c, i) => <li key={c.id}><button type="button" aria-current={stop === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}><span>{c.short}</span></button></li>)}
            </ol>
          </nav>
        </div>
      </div>
    </section>
  );
}
