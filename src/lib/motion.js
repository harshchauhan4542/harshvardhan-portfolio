import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Progress (0 to 1) through a tall section whose first view stays on screen while it scrolls. */
export const followScroll = (section, view, onMove) => ScrollTrigger.create({
  trigger: section, start: 'top top', end: () => `+=${section.offsetHeight - view.offsetHeight}`, // the view can be taller than the screen
  onUpdate: onMove, onRefresh: onMove,
});

export { gsap, ScrollTrigger, SplitText, useGSAP };
