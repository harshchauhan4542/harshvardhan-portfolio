import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import { getFlag, setFlag } from '../../lib/storage';
import { lockScroll } from '../../lib/scroll';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

/** Rolling 0 to 100 counter with the name emblem, shown once per visit. */
export default function Loader() {
  const { setIntroDone } = useGame();
  const [show] = useState(() => !prefersReducedMotion() && !getFlag('session', 'hv-seen'));
  const [gone, setGone] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!show) { setIntroDone(true); return undefined; }
    setFlag('session', 'hv-seen');
    lockScroll(true);
    const el = root.current;
    const strip = (k) => el.querySelector(`[data-strip="${k}"]`);
    const sH = strip('h'); const sT = strip('t'); const sO = strip('o');
    const move = (s, i) => { s.style.transform = `translateY(${-i}em)`; };
    const p = { v: 0 };
    const tl = gsap.timeline()
      .to(p, {
        v: 100, duration: 1.1, ease: 'power2.inOut',
        onUpdate() {
          const v = p.v;
          const ones = v % 10;
          const tens = Math.floor(v / 10) + Math.max(0, ones - 9);
          const hund = Math.floor(v / 100) + Math.max(0, (v % 100) - 99);
          move(sO, ones);
          move(sT, tens % 10);
          move(sH, Math.min(hund, 1));
        },
      })
      .to(el, {
        yPercent: -100, duration: 0.7, ease: 'power3.inOut',
        onStart: () => { lockScroll(false); setIntroDone(true); },
        onComplete: () => setGone(true),
      }, '+=0.05');
    return () => { tl.kill(); lockScroll(false); };
  }, [show, setIntroDone]);

  if (!show || gone) return null;
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__inner">
        <div className="counter">
          <span className="counter__col"><span className="counter__strip" data-strip="h"><span>0</span><span>1</span></span></span>
          <span className="counter__col"><span className="counter__strip" data-strip="t">{DIGITS.map((d, i) => <span key={i}>{d}</span>)}</span></span>
          <span className="counter__col"><span className="counter__strip" data-strip="o">{DIGITS.map((d, i) => <span key={i}>{d}</span>)}</span></span>
        </div>
        <img className="loader__emblem" src="/assets/name-emblem-960.webp" srcSet="/assets/name-emblem-640.webp 640w, /assets/name-emblem-960.webp 960w, /assets/name-emblem.webp 1600w" sizes="(max-width: 600px) 78vw, 460px" alt="" width="1600" height="561" fetchPriority="high" />
      </div>
    </div>
  );
}
