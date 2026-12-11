import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

const ENTRIES = [50, 110, 170, 230, 290];
const GATE = { x: 290, y: 170 };

/** PayPilot: five ways in, one gate, one charge. A replayed request is turned away. */
export default function PayGate() {
  const root = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
    ENTRIES.forEach((y, i) => {
      const at = i * 1.15;
      const dot = `.pg-dot-${i}`;
      tl.fromTo(dot, { attr: { cx: 70, cy: y }, opacity: 0 }, { opacity: 1, duration: 0.15 }, at)
        .to(dot, { attr: { cx: 150 }, duration: 0.35, ease: 'none' }, at)
        .to(dot, { attr: { cx: GATE.x - 16, cy: GATE.y }, duration: 0.6, ease: 'power1.in' }, at + 0.35);
      if (i === 3) { // the same request again: bounced
        tl.to(dot, { attr: { cx: GATE.x - 70, cy: 318 }, duration: 0.6, ease: 'power2.out' }, at + 0.95)
          .to('.pg-replay', { opacity: 1, duration: 0.2 }, at + 1)
          .to([dot, '.pg-replay'], { opacity: 0, duration: 0.4 }, at + 2.1);
      } else {
        tl.to('.pg-gate', { scaleX: 1.35, transformOrigin: '50% 50%', duration: 0.12, yoyo: true, repeat: 1 }, at + 0.95)
          .to(dot, { attr: { cx: 440 }, duration: 0.5, ease: 'power2.out' }, at + 0.98)
          .to(dot, { opacity: 0, duration: 0.15 }, at + 1.35)
          .fromTo('.pg-end', { attr: { r: 13 } }, { attr: { r: 19 }, duration: 0.15, yoyo: true, repeat: 1 }, at + 1.35);
      }
    });
  }, { scope: root });

  return (
    <svg className="fig" viewBox="0 0 520 360" ref={root} role="img" aria-label="Five entry points lead to a single gate. Requests that pass are charged once; a repeated request is turned away.">
      {ENTRIES.map((y) => <path key={y} className="fig-line" d={`M70 ${y}H150L${GATE.x} ${GATE.y}`} />)}
      <path className="fig-line" d={`M${GATE.x} ${GATE.y}H440`} />
      {ENTRIES.map((y) => <circle key={y} className="fig-node" cx="64" cy={y} r="7" />)}
      <rect className="pg-gate fig-solid" x={GATE.x - 6} y={GATE.y - 54} width="12" height="108" rx="3" />
      <circle className="pg-end fig-node" cx="452" cy={GATE.y} r="13" />
      {ENTRIES.map((y, i) => <circle key={y} className={`pg-dot-${i} ${i === 3 ? 'fig-warm' : 'fig-blue'}`} cx="70" cy={y} r="7" opacity="0" />)}
      <text x="50" y="338">5 entry points</text>
      <text x={GATE.x} y="96" textAnchor="middle">One gate</text>
      <text x="452" y="216" textAnchor="middle">Charged once</text>
      <text className="pg-replay fig-warm-text" x={GATE.x - 52} y="323" opacity="0">Replay, turned away</text>
    </svg>
  );
}
