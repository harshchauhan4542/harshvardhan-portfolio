import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../../../data/profile';
import { useHeroIntro } from '../../../hooks/useHeroIntro';
import CavernScene from '../../game/CavernScene';
import { SectionFloor } from '../../game/EnvSection';
import WorkIndex from './WorkIndex';

/** Home header: intro on the left, selected-work index on the right (stacked on phones). */
export default function Hero() {
  const root = useRef(null);
  useHeroIntro(root);
  return (
    <section className="hero hero--home hk-env" id="top" data-area="gate" ref={root}>
      <CavernScene seed={7} />
      <div className="wrap hero__wrap">
        <div className="hero__grid">
          <div className="hero__copy">
            <h1 className="hero__title" data-hero-title>{profile.tagline}</h1>
            <p className="hero__lead" data-hero-fade>{profile.intro}</p>
            <div className="hero__actions" data-hero-fade>
              <Link className="btn btn--primary" to="/experience">See my experience</Link>
              <Link className="btn btn--ghost" to="/contact">Get in touch</Link>
            </div>
            <ul className="hero__points" data-hero-fade>
              {profile.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
          <WorkIndex />
        </div>
      </div>
      <SectionFloor seed={77} />
    </section>
  );
}
