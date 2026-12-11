import { useEffect, useRef, useState } from 'react';
import { caseStudies } from '../../data/caseStudies';
import { lockScroll } from '../../lib/scroll';

/** The narrated demo, in a dialog large enough to watch. */
function Demo({ study, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal(); lockScroll(true);
    return () => lockScroll(false);
  }, []);
  return (
    <dialog className="demo" ref={ref} aria-label={`${study.name} demo`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <video controls autoPlay playsInline poster={study.poster} aria-label={`${study.name} demo with voiceover, ${study.duration}`}>
        <source src={study.video} type="video/mp4" />
      </video>
      <button className="btn btn--light btn--small" type="button" onClick={() => ref.current.close()}>Close the demo</button>
    </dialog>
  );
}

/** Product case studies as three compact cards. The case study itself holds the detail. */
export default function Products() {
  const [demo, setDemo] = useState(null);
  return (
    <>
      <ol className="products">
        {caseStudies.map((c) => (
          <li key={c.id} id={c.id} className={`product product--${c.id}`}>
            <div className="product__screen"><img src={`/assets/work/${c.id}.webp`} alt={c.screen} width="960" height="540" loading="lazy" decoding="async" /></div>
            <div className="product__text">
              <h3>{c.name}</h3>
              <p>{c.title}</p>
              <div className="actions">
                <a className="btn btn--small btn--ink" href={c.url} target="_blank" rel="noopener" aria-label={`Read the ${c.name} case study`}>Case study</a>
                <button className="btn btn--small btn--ink-outline" type="button" onClick={() => setDemo(c)} aria-label={`Watch the ${c.name} demo, ${c.duration}`}>Demo ({c.duration})</button>
                {c.live && <a className="btn btn--small btn--ink-outline" href={c.live} target="_blank" rel="noopener" aria-label={`Open ${c.name}`}>Live app</a>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      {demo && <Demo study={demo} onClose={() => setDemo(null)} />}
    </>
  );
}
