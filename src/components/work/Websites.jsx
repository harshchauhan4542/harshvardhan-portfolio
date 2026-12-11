import { useRef } from 'react';
import { concepts } from '../../data/websites';
import { gsap, useGSAP } from '../../lib/motion';

/**
 * Concept websites as small cards in each site's own colours. Point at one and its page
 * scrolls from top to bottom; on touch screens it moves as the card passes through the view.
 */
export default function Websites() {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(hover: none) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.site__window', root.current).forEach((el) => {
        const page = el.firstElementChild;
        gsap.to(page, {
          y: () => -Math.min(page.offsetHeight - el.offsetHeight, el.offsetHeight * 1.6), ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 45%', end: 'bottom 5%', scrub: 0.5, invalidateOnRefresh: true },
        });
      });
    });
  }, { scope: root });

  return (
    <ul className="sites" ref={root}>
      {concepts.map((c) => (
        <li className="product site" key={c.name} style={{ '--pt': c.card[0], '--pc': c.card[1] }}>
          <div className="site__window"><img src={`/assets/work/${c.image}-page.webp`} alt="" width="960" height={c.pageHeight} loading="lazy" decoding="async" style={{ '--page': `${((c.pageHeight / 960) * 100).toFixed(1)}cqw`, '--time': `${(c.pageHeight / 620).toFixed(1)}s` }} /></div>
          <div className="product__text">
            <h3>{c.name}</h3>
            <p>{c.type}</p>
            <div className="actions"><a className="btn btn--small btn--ink" href={c.url} target="_blank" rel="noopener" aria-label={`Open the ${c.name} website`}>Open website</a></div>
          </div>
        </li>
      ))}
    </ul>
  );
}
