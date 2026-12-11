import { useRef } from 'react';
import { concepts } from '../../data/websites';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/motion';

/** Concept sites: a row that moves sideways as you scroll, or swipes on touch screens. */
export default function Concepts() {
  const viewport = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const el = viewport.current;
      const track = el.firstElementChild;
      const dist = () => Math.max(0, track.scrollWidth - el.clientWidth);
      el.classList.add('is-driven');
      const slide = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'center 54%', end: () => `+=${dist()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      });
      gsap.utils.toArray('.concept__phone', track).forEach((ph) => {
        gsap.from(ph, {
          yPercent: 45, ease: 'none',
          scrollTrigger: { trigger: ph, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true },
        });
      });
      // cards lean into the direction of travel, then settle
      const lean = gsap.quickTo(track.children, 'skewX', { duration: 0.5, ease: 'power3' });
      const settle = gsap.delayedCall(0.12, () => lean(0)).pause();
      ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: () => `+=${dist() + window.innerHeight * 2}`,
        onUpdate: (s) => { lean(gsap.utils.clamp(-7, 7, s.getVelocity() / -260)); settle.restart(true); },
      });
      // keyboard users: bring the focused card into view
      const onFocus = (e) => {
        const card = e.target.closest('.concept'); const st = slide.scrollTrigger;
        el.scrollLeft = 0;
        if (card && e.target.matches(':focus-visible')) window.scrollTo(0, st.start + Math.min(dist(), card.offsetLeft - 40));
      };
      el.addEventListener('focusin', onFocus);
      return () => { el.classList.remove('is-driven'); el.removeEventListener('focusin', onFocus); };
    });
  }, { scope: viewport });

  return (
    <div className="concepts" ref={viewport}>
      <ul className="concepts__track">
        {concepts.map((c) => (
          <li className="concept" key={c.name}>
            <a href={c.url} target="_blank" rel="noopener">
              <span className="concept__shot">
                <img src={`/assets/work/${c.image}.webp`} alt="" width="1440" height="900" loading="lazy" decoding="async" />
                <span className="concept__phone"><img src={`/assets/work/${c.image}-mobile.webp`} alt="" width="585" height="1266" loading="lazy" decoding="async" /></span>
              </span>
              <span className="concept__name">{c.name}</span>
              <span className="concept__type">{c.type}</span>
            </a>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
