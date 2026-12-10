import { gsap, SplitText, useGSAP, prefersReducedMotion } from '../lib/motion';
import { useGame } from '../context/GameContext';

/**
 * Plays a page header's intro once the loader is gone: the title rises line
 * by line, then every [data-hero-fade] element fades up. Returns the timeline
 * through `onTimeline` so callers can add their own steps.
 */
export function useHeroIntro(scope, onTimeline) {
  const { introDone } = useGame();
  useGSAP(
    () => {
      if (!introDone) return;
      const title = scope.current.querySelector('[data-hero-title]');
      const fades = gsap.utils.toArray('[data-hero-fade]', scope.current);
      if (prefersReducedMotion()) {
        gsap.set(title, { visibility: 'visible' });
        gsap.set(fades, { opacity: 1 });
        onTimeline?.(null);
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (title) {
        const split = SplitText.create(title, { type: 'lines', mask: 'lines' });
        gsap.set(title, { visibility: 'visible' });
        tl.from(split.lines, { yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.09, onComplete: () => split.revert() }, 0);
      }
      if (fades.length) tl.fromTo(fades, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.3);
      onTimeline?.(tl);
    },
    { scope, dependencies: [introDone] },
  );
}
