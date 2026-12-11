import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

const STEPS = 6; const CAP = 4;
const X = (s) => 40 + s * 74; const Y = (j) => 172 - j * 36;
const top = (s) => Math.min(s, CAP);

const edges = []; const nodes = [];
for (let s = 0; s <= STEPS; s += 1) {
  for (let j = -top(s); j <= top(s); j += 1) {
    nodes.push([s, j]);
    if (s < STEPS) {
      // three branches from each node; at the edges of a Hull-White tree they bend inward
      const mid = Math.abs(j) === CAP ? j - Math.sign(j) : j;
      [-1, 0, 1].forEach((d) => edges.push([s, j, mid + d]));
    }
  }
}
const step = (j) => {
  const mid = Math.abs(j) === CAP ? j - Math.sign(j) : j;
  return mid + [-1, 0, 0, 1][Math.floor(Math.random() * 4)];
};
const randomPath = () => {
  let j = 0; let d = `M${X(0)} ${Y(0)}`;
  for (let s = 0; s < STEPS; s += 1) { j = step(j); d += `L${X(s + 1)} ${Y(j)}`; }
  return d;
};

/** Quant framework: the trinomial interest-rate tree, with one possible path at a time. */
export default function PriceTree() {
  const root = useRef(null);
  useGSAP((_, contextSafe) => {
    const path = root.current.querySelector('.pt-path');
    path.setAttribute('d', randomPath());
    if (prefersReducedMotion()) return;
    const walk = contextSafe(() => {
      path.setAttribute('d', randomPath());
      const len = path.getTotalLength();
      gsap.timeline({ onComplete: walk })
        .fromTo(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' })
        .to(path, { opacity: 0, duration: 0.4 }, '+=0.7');
    });
    gsap.set(path, { opacity: 0 });
    gsap.from('.pt-edge', { opacity: 0, duration: 0.3, stagger: 0.008 });
    gsap.delayedCall(0.9, walk);
  }, { scope: root });
  return (
    <svg className="fig" viewBox="0 0 520 360" ref={root} role="img" aria-label="A trinomial tree: each node branches up, level or down, and one path through it is highlighted.">
      {edges.map(([s, a, b]) => <path key={`${s}${a}${b}`} className="pt-edge fig-line" d={`M${X(s)} ${Y(a)}L${X(s + 1)} ${Y(b)}`} />)}
      {nodes.map(([s, j]) => <circle key={`${s}${j}`} className="fig-node" cx={X(s)} cy={Y(j)} r="4" />)}
      <path className="pt-path" />
      <text x="28" y="350">Today</text>
      <text x={X(STEPS)} y="350" textAnchor="middle">Expiry</text>
    </svg>
  );
}
