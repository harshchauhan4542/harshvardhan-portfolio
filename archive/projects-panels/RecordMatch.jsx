import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

// [text, group, scattered x%, y%]
const RECORDS = [
  ['Sharma Traders', 0, 4, 6], ['Cafe Lumiere', 1, 55, 2], ['नोवा टेक्सटाइल्स', 2, 20, 23],
  ['SHARMA TRDRS.', 0, 58, 30], ['Nova Textiles Ltd', 2, 2, 46], ['カフェ・ルミエール', 1, 42, 51],
  ['शर्मा ट्रेडर्स', 0, 70, 66], ['Café Lumière', 1, 6, 74], ['NOVA TEXTILE', 2, 40, 84],
];
const ROWS = [8, 40, 72];

/** Entity resolution: the same three businesses, written nine ways, find each other. */
export default function RecordMatch() {
  const root = useRef(null);
  useGSAP(() => {
    const chips = gsap.utils.toArray('.rm__chip', root.current);
    const seen = [0, 0, 0];
    const goal = chips.map((_, i) => { const g = RECORDS[i][1]; const n = seen[g]++; return { left: `${4 + n * 32}%`, top: `${ROWS[g] + (n % 2) * 3}%` }; });
    if (prefersReducedMotion()) {
      chips.forEach((c, i) => { gsap.set(c, goal[i]); c.classList.add('is-matched'); });
      return;
    }
    const mark = (on) => () => chips.forEach((c) => c.classList.toggle('is-matched', on));
    const tl = gsap.timeline({ repeat: -1, yoyo: false, repeatDelay: 0.4, delay: 0.6 });
    chips.forEach((c, i) => tl.to(c, { ...goal[i], duration: 1.1, ease: 'power3.inOut' }, RECORDS[i][1] * 0.35));
    tl.call(mark(true), null, '-=0.1').to({}, { duration: 3 }).call(mark(false));
    chips.forEach((c, i) => tl.to(c, { left: `${RECORDS[i][2]}%`, top: `${RECORDS[i][3]}%`, duration: 1, ease: 'power3.inOut' }, 5.2 + i * 0.03));
  }, { scope: root });
  return (
    <div className="fig rm" ref={root} role="img" aria-label="Nine spellings of three made-up businesses, in several scripts, sorting themselves into three groups.">
      {RECORDS.map(([t, g, x, y]) => <span key={t} className={`rm__chip rm__chip--${g}`} style={{ left: `${x}%`, top: `${y}%` }}>{t}</span>)}
    </div>
  );
}
