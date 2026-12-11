import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

/** Huge line of text that drifts sideways as you scroll past it. */
export default function BigLine({ text = "Let's build something" }) {
  const root = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo('.bigline__track', { xPercent: 0 }, {
      xPercent: -28, ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
  }, { scope: root });
  return (
    <div className="bigline" ref={root} aria-hidden="true">
      <div className="bigline__track">
        {[0, 1, 2, 3].map((i) => (
          <span className="bigline__part" key={i}>
            <span className={i % 2 ? 'o' : undefined}>{text}</span>
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
