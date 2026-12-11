import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '../lib/motion';

/**
 * The few animations shared by every page, chosen with data attributes:
 *  data-hero-title   page title rises line by line on load
 *  data-hero-fade    supporting text follows it
 *  data-rule         a dividing line draws across when it comes into view
 */
export function useMotion(scope) {
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const all = (sel) => gsap.utils.toArray(sel, scope.current);

    all('[data-hero-title]').forEach((el) => {
      let played = false;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: 'visible' });
          if (played) return undefined;
          return gsap.from(self.lines, {
            yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.09, delay: 0.1,
            onComplete: () => { played = true; },
          });
        },
      });
    });
    const fades = all('[data-hero-fade]');
    if (fades.length) gsap.fromTo(fades, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power1.out', stagger: 0.1, delay: 0.5 });

    all('[data-rule]').forEach((el) => {
      gsap.fromTo(el, { '--rule': 0 }, { '--rule': 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, { scope });
}
