import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from '../lib/motion';

const once = (trigger, start = 'top 85%') => ({ trigger, start, toggleActions: 'play none none none' });

/**
 * Scroll reveals for everything inside `scope`, chosen with data-reveal:
 *  blur     heading lines un-blur one by one (its ornament draws out underneath)
 *  chars    big title: letters rise and tip up out of a mask
 *  rise     block fades up
 *  stagger  each child fades up in turn
 *  panel    card wipes open from the top, then its contents cascade in
 *  media    picture or video wipes in sideways while settling from a zoom
 *  equation words pop in one by one, the plus signs spin into place
 *  draw     every outlined path in an svg draws itself
 */
export function useReveal(scope) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const all = (sel) => gsap.utils.toArray(sel, scope.current);

      all('[data-reveal="blur"]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          autoSplit: true,
          onSplit(self) {
            const tl = gsap.timeline({ scrollTrigger: once(el, 'top 88%') });
            tl.fromTo(
              self.lines,
              { opacity: 0, filter: 'blur(10px)', y: 15 },
              { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.6, ease: 'power1.out', stagger: 0.12 },
            );
            tl.fromTo(el, { '--orn': '0%' }, { '--orn': '100%', duration: 1.1, ease: 'power3.inOut' }, 0.15);
            return tl;
          },
        });
      });

      all('[data-reveal="chars"]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines,words,chars',
          mask: 'lines',
          autoSplit: true,
          onSplit(self) {
            const tl = gsap.timeline({ scrollTrigger: once(el, 'top 85%') });
            tl.from(self.chars, {
              yPercent: 115, rotate: 12, opacity: 0, transformOrigin: '0% 100%',
              duration: 0.9, ease: 'power4.out', stagger: { each: 0.018 },
            });
            tl.fromTo(el, { '--orn': '0%' }, { '--orn': '100%', duration: 1.2, ease: 'power3.inOut' }, 0.4);
            return tl;
          },
        });
      });

      all('[data-reveal="rise"]').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 28, duration: 0.8, ease: 'power2.out', scrollTrigger: once(el, 'top 90%') });
      });

      all('[data-reveal="stagger"]').forEach((el) => {
        gsap.from(el.children, {
          opacity: 0, y: 40, scale: 0.97, duration: 0.9, ease: 'power3.out', stagger: 0.12,
          scrollTrigger: once(el, 'top 85%'),
        });
      });

      all('[data-reveal="panel"]').forEach((el) => {
        // the panel's own content, two levels down, not anything with a reveal of its own
        const kids = gsap.utils.toArray(el.querySelectorAll(':scope > * > *'))
          .filter((k) => k.parentElement.closest('[data-reveal]') === el);
        const num = el.querySelector(':scope > .proj__num');
        const tl = gsap.timeline({ scrollTrigger: once(el, 'top 82%') });
        tl.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)', y: 60 },
          { clipPath: 'inset(-20% -20% -20% -20%)', y: 0, duration: 1.1, ease: 'power4.out', clearProps: 'clipPath,transform' },
        );
        if (num) tl.from(num, { opacity: 0, scale: 0.4, rotate: -25, duration: 1, ease: 'back.out(2)' }, 0.25);
        if (kids.length) {
          tl.from(kids, { opacity: 0, y: 26, filter: 'blur(6px)', duration: 0.7, ease: 'power2.out', stagger: 0.06, clearProps: 'filter' }, 0.3);
        }
      });

      all('[data-reveal="media"]').forEach((el) => {
        const fromRight = el.matches('.case--flip *');
        const inner = el.querySelector('video, img');
        const tl = gsap.timeline({ scrollTrigger: once(el, 'top 80%') });
        tl.fromTo(
          el,
          { clipPath: fromRight ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' },
          0.2,
        );
        if (inner) tl.from(inner, { scale: 1.25, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0.2);
      });

      all('[data-reveal="equation"]').forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: once(el, 'top 85%') });
        tl.from(el.querySelectorAll('.equation__part > span'), {
          opacity: 0, y: 30, scale: 0.7, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.22,
        });
        tl.from(el.querySelectorAll('.equation__part > b'), {
          opacity: 0, rotate: -180, scale: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.22,
        }, 0.15);
        tl.from(el.querySelector('.equation__result'), { opacity: 0, filter: 'blur(8px)', x: -20, duration: 0.9, ease: 'power2.out', clearProps: 'filter' }, '-=0.2');
      });

      all('[data-reveal="draw"]').forEach((el) => {
        const paths = el.querySelectorAll('path');
        paths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.to(paths, {
          strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.15,
          clearProps: 'strokeDasharray,strokeDashoffset',
          scrollTrigger: once(el, 'top 88%'),
        });
      });


      if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope },
  );
}
