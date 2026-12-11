import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { roles } from '../../data/experience';
import { gsap, useGSAP } from '../../lib/motion';

const PATH = 'M-20 560 C 160 560 250 520 360 430 S 560 300 700 290 S 930 210 1060 110 S 1220 10 1300 -30';
// where each stop sits along the path (viewBox 1280 x 600) and which side its text hangs
const STOPS = [
  { at: 0.12, x: 150, y: 548, side: 'above', when: '2023', org: 'IIT Kharagpur', role: 'Started Aerospace Engineering', to: '/experience#iit-kharagpur' },
  { at: 0.36, x: 424, y: 378, side: 'below', id: 'past-perfect' },
  { at: 0.6, x: 700, y: 290, side: 'above', id: 'climitra' },
  { at: 0.86, x: 1018, y: 144, side: 'below', id: 'windflow' },
].map((s) => ({ ...roles.find((r) => r.id === s.id), ...s, to: s.to || `/experience#${s.id}` }));

/** Experience, oldest to newest, as a climb. A plane flies it as you scroll. */
export default function FlightPath() {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (prefers-reduced-motion: no-preference)', () => {
      const path = root.current.querySelector('.flight__done');
      const plane = root.current.querySelector('.flight__plane');
      const stops = [...root.current.querySelectorAll('.stop')];
      const dots = [...root.current.querySelectorAll('.flight__dot')];
      const len = path.getTotalLength();
      const s = { p: 0 };
      const place = () => {
        const l = s.p * len;
        const a = path.getPointAtLength(Math.max(0, l - 6)); const b = path.getPointAtLength(Math.min(len, l + 6));
        path.style.strokeDasharray = `${l} ${len}`;
        plane.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`);
        stops.forEach((el, i) => { const on = b.x >= STOPS[i].x - 4; el.classList.toggle('is-on', on); dots[i].classList.toggle('is-on', on); });
      };
      root.current.classList.add('is-flown');
      place();
      gsap.to(s, { p: 1, ease: 'none', onUpdate: place, scrollTrigger: { trigger: root.current, start: 'top 72%', end: 'bottom 62%', scrub: 0.6 } });
      return () => root.current?.classList.remove('is-flown');
    });
  }, { scope: root });

  return (
    <div className="flight" ref={root}>
      <svg viewBox="0 0 1280 600" aria-hidden="true">
        <path className="flight__ahead" d={PATH} />
        <path className="flight__done" d={PATH} />
        {STOPS.map((s) => <circle key={s.org} className="flight__dot" cx={s.x} cy={s.y} r="8" />)}
        <g className="flight__plane" transform="translate(1180 45) rotate(-34)">
          <path d="M34 0C30-5 16-6 8-6L-8-34h-8l7 28-17 1-7-9h-5l4 14-4 14h5l7-9 17 1-7 28h8L8 6c8 0 22-1 26-6z" />
        </g>
      </svg>
      <ol className="flight__stops">
        {STOPS.map((s) => (
          <li key={s.org} className={`stop stop--${s.side}`} style={{ '--x': `${(s.x / 1280) * 100}%`, '--y': `${(s.y / 600) * 100}%` }}>
            <Link to={s.to}>
              <span className="stop__when">{s.when}</span>
              <strong>{s.org}</strong>
              <span>{s.role}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
