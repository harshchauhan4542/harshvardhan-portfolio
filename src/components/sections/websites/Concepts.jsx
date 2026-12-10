import { useRef } from 'react';
import { concepts } from '../../../data/websites';
import { gsap, useGSAP, prefersReducedMotion } from '../../../lib/motion';
import EnvSection from '../../game/EnvSection';
import SectionHead from '../../ui/SectionHead';
import Relic from '../../game/Relic';

/** Concept sites: a row that slides sideways on desktop, swipeable on phones. */
export default function Concepts() {
  const viewport = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const track = viewport.current.querySelector('.concepts__track');
    const mm = gsap.matchMedia();
    mm.add('(min-width: 992px)', () => {
      const dist = () => Math.max(0, track.scrollWidth - viewport.current.clientWidth);
      const slide = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: viewport.current,
          start: 'center center',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      // as each card slides in from the right, its screenshot settles and the phone floats up
      // (through CSS variables, so the hover transitions on transform keep working)
      const cards = gsap.utils.toArray('.cc', track);
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { '--zoom': 1.3, '--lift': '40%', '--tilt': '6deg', '--meta-o': 0, '--meta-x': '60px' },
          {
            '--zoom': 1, '--lift': '0%', '--tilt': '0deg', '--meta-o': 1, '--meta-x': '0px', ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'center center', scrub: true },
          },
        );
      });
      return () => gsap.set([track, ...cards], { clearProps: 'all' });
    });
  }, { scope: viewport });

  return (
    <EnvSection className="concepts" id="concepts" area="dream" seed={870}>
      <div className="wrap">
        <SectionHead title="Concept websites">
          Sample websites I designed and built to show what I can make for other kinds of businesses. Open any of them and click around.
        </SectionHead>
      </div>
      <div className="concepts__viewport" ref={viewport}>
        <div className="concepts__track">
          {concepts.map((c) => (
            <article className="cc" key={c.name}>
              <a className="cc__media" href={c.url} target="_blank" rel="noopener" aria-label={`Open the ${c.name} demo`}>
                <div className="cc__shot">
                  <img src={`/assets/work/${c.image}.webp`} alt={`${c.name} website on desktop`} width="1440" height="900" loading="lazy" />
                </div>
                <span className="cc__phone">
                  <img src={`/assets/work/${c.image}-mobile.webp`} alt="" width="585" height="1266" loading="lazy" />
                </span>
              </a>
              <div className="cc__meta">
                <h3>{c.name}</h3>
                <span className="cc__tag">Concept</span>
                <p className="cc__type">{c.type}</p>
                <p className="cc__desc">{c.text}</p>
                <a className="link" href={c.url} target="_blank" rel="noopener">Open the live demo</a>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="wrap">
        <p className="concepts__note">These are not real businesses. Each demo is a working website you can use as a starting point for yours.</p>
      </div>
      <Relic id="r3" style={{ right: '5%', top: '12%' }} />
    </EnvSection>
  );
}
