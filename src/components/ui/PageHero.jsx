import { useRef } from 'react';
import CavernScene from '../game/CavernScene';
import { SectionFloor } from '../game/EnvSection';
import { useHeroIntro } from '../../hooks/useHeroIntro';

/** Header for the inner pages: a cavern scene, a big title and a short lead. */
export default function PageHero({ eyebrow, title, lead, seed, area, id, children }) {
  const root = useRef(null);
  useHeroIntro(root);
  return (
    <section className="page-hero hk-env" ref={root} data-area={area} id={id}>
      <CavernScene seed={seed} light={[1180, 430]} />
      <div className="wrap page-hero__inner">
        {eyebrow && <p className="eyebrow" data-hero-fade>{eyebrow}</p>}
        <h1 className="page-hero__title" data-hero-title>{title}</h1>
        {lead && <p className="page-hero__lead" data-hero-fade>{lead}</p>}
        {children}
      </div>
      <SectionFloor seed={(seed || 1) + 77} />
    </section>
  );
}
