import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, useGSAP, prefersReducedMotion } from '../../../lib/motion';
import { useGame } from '../../../context/GameContext';

const WORK = [
  { name: 'Pinpitch', note: 'Live SaaS that turns Google Maps into a client list', to: '/projects#pinpitch' },
  { name: 'PayPilot', note: 'Checkout gateway that lets AI agents pay safely', to: '/experience#paypilot' },
  { name: 'Synthetic-Bull', note: 'Exchange matching 500K+ orders a second', to: '/experience#synthetic-bull' },
  { name: 'Entity Resolution', note: '10M records matched, top 300 of 30,000+ teams', to: '/experience#entity-resolution' },
  { name: 'CampusFest Growth Center', note: 'A sponsorship spreadsheet turned into weekly decisions', to: '/projects#campusfest' },
  { name: 'Aangan', note: 'A studio website that sells the way families buy', to: '/projects#aangan' },
];

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** Home hero, right side: an engraved index of selected work, each row a way in. */
export default function WorkIndex() {
  const root = useRef(null);
  const { introDone } = useGame();

  useGSAP(
    () => {
      if (!introDone || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.timeline({ delay: 0.35, defaults: { ease: 'power3.out' } })
        .from(q('.wi__head > *'), { opacity: 0, y: 14, duration: 0.7, stagger: 0.08 })
        .from(q('.wi__rule'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.9, stagger: 0.07, ease: 'power2.inOut' }, 0.2)
        .from(q('.wi__num'), { opacity: 0, rotate: -40, scale: 0.4, duration: 0.8, stagger: 0.07, ease: 'back.out(2)' }, 0.35)
        .from(q('.wi__name'), { opacity: 0, x: 28, filter: 'blur(6px)', duration: 0.8, stagger: 0.07, clearProps: 'filter' }, 0.4)
        .from(q('.wi__note'), { opacity: 0, y: 8, duration: 0.7, stagger: 0.07 }, 0.55)
        .from(q('.wi__foot'), { opacity: 0, y: 10, duration: 0.7 }, '-=0.3');
    },
    { scope: root, dependencies: [introDone] },
  );

  return (
    <nav className="wi" ref={root} data-hero-fade aria-label="Selected work">
      <div className="wi__head">
        <p className="wi__eyebrow">Selected work</p>
        <p className="wi__lede">Six things I've built, from AI payments to websites. Pick one.</p>
      </div>
      <ol className="wi__list">
        {WORK.map((w, i) => (
          <li key={w.name}>
            <span className="wi__rule" aria-hidden="true" />
            <Link className="wi__row" to={w.to}>
              <span className="wi__num" aria-hidden="true">{NUMERALS[i]}</span>
              <span className="wi__text">
                <span className="wi__name">{w.name}</span>
                <span className="wi__note">{w.note}</span>
              </span>
              <span className="wi__arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="wi__foot">
        <Link className="link" to="/projects">See every project and case study</Link>
      </p>
    </nav>
  );
}
