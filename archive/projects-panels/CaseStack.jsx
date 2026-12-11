import { useRef, useState } from 'react';
import { caseStudies } from '../../data/caseStudies';
import { gsap, useGSAP } from '../../lib/motion';
import { SCENES } from './scenes';

/** One product: its story, and a scene that acts out what it does (or the narrated demo). */
function Product({ c }) {
  const [video, setVideo] = useState(false);
  const Scene = SCENES[c.id];
  return (
    <article className={`case__panel case__panel--${c.id}`}>
      <div className="case__text">
        <h3>{c.name}</h3>
        <p className="case__title">{c.title}</p>
        <p className="case__summary">{c.summary}</p>
        <p className="case__role">{c.meta}. {c.role}.</p>
        <div className="actions">
          <a className="btn btn--ink" href={c.url} target="_blank" rel="noopener">Read the case study</a>
          <button className="btn btn--ink-outline" type="button" aria-pressed={video} onClick={() => setVideo((v) => !v)}>
            {video ? 'Close the demo' : `Watch the demo (${c.duration})`}
          </button>
          {c.live && <a className="btn btn--ink-outline" href={c.live} target="_blank" rel="noopener">Try the live app</a>}
        </div>
      </div>
      <div className="case__media">
        <Scene />
        {video && (
          <div className="case__video">
            <video controls autoPlay playsInline poster={c.poster} aria-label={`${c.name} demo with voiceover, ${c.duration}`}>
              <source src={c.video} type="video/mp4" />
            </video>
          </div>
        )}
      </div>
    </article>
  );
}

/** The products as full-width panels. On large screens each pins, and the next slides over it while it tips back and dims. */
export default function CaseStack() {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.case', root.current);
      cards.slice(0, -1).forEach((c, i) => {
        gsap.fromTo(c.firstElementChild, { scale: 1, rotateX: 0, filter: 'brightness(1)' }, {
          scale: 0.9, rotateX: -7, filter: 'brightness(.72)', ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 90px', scrub: true },
        });
      });
    });
  }, { scope: root });

  return (
    <ol className="cases" ref={root}>
      {caseStudies.map((c) => <li key={c.id} id={c.id} className="case"><Product c={c} /></li>)}
    </ol>
  );
}
