import { useRef, useState } from 'react';
import { projects } from '../../data/projects';
import { FIGURES } from '../figures';
import { ScrollTrigger, useGSAP } from '../../lib/motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';

function FigurePanel({ id }) {
  const { Figure, caption } = FIGURES[id];
  return (
    <figure className="panel">
      <div className="panel__stage"><Figure /></div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/**
 * Engineering projects. On large screens the live figure stays in view and
 * changes to match the project being read.
 */
export default function Engineering() {
  const root = useRef(null);
  const wide = useMediaQuery('(min-width: 1000px)');
  const [active, setActive] = useState(projects[0].id);

  useGSAP(() => {
    if (!wide) return;
    root.current.querySelectorAll('.eng__item').forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 55%', end: 'bottom 55%',
        onToggle: (s) => { if (s.isActive) setActive(el.dataset.id); },
      });
    });
  }, { scope: root, dependencies: [wide], revertOnUpdate: true });

  return (
    <div className="eng" ref={root}>
      <ol className="eng__list">
        {projects.map((p) => (
          <li key={p.id} id={p.id} data-id={p.id} className={`eng__item${wide && active === p.id ? ' is-active' : ''}`}>
            <h3>{p.name}</h3>
            <p className="eng__sub">{p.sub}</p>
            {!wide && <FigurePanel id={p.id} />}
            <p className="eng__summary">{p.summary}</p>
            <p className="eng__meta">{p.meta}</p>
            <ul className="points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="tags">Topics and tools: {p.tags.join(', ')}</p>
          </li>
        ))}
      </ol>
      {wide && <div className="eng__aside"><FigurePanel key={active} id={active} /></div>}
    </div>
  );
}
