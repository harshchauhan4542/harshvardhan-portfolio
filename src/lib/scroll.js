import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './motion';

let lenis = null;

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

export function scrollToTarget(target, { immediate = false, offset = 0 } = {}) {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (lenis) {
    lenis.resize(); // the page may have grown since Lenis last measured it
    lenis.scrollTo(el ?? 0, { immediate, offset, force: true, duration: 1.2 });
    return;
  }
  const top = el && el.getBoundingClientRect ? el.getBoundingClientRect().top + window.scrollY + offset : 0;
  window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function lockScroll(locked) {
  if (lenis) (locked ? lenis.stop() : lenis.start());
  document.body.style.overflow = locked ? 'hidden' : '';
}
