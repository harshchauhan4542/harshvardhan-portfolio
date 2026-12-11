import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

/** A thin glowing thread across the top that fills as you read down the page. */
export default function ScrollProgress() {
  const bar = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
  });
  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
