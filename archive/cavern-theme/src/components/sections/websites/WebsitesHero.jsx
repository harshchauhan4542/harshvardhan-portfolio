import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { scrollToTarget } from '../../../lib/scroll';
import { useHeroIntro } from '../../../hooks/useHeroIntro';
import CavernScene from '../../game/CavernScene';
import { SectionFloor } from '../../game/EnvSection';
import Showcase from './Showcase';

export default function WebsitesHero() {
  const root = useRef(null);
  useHeroIntro(root);

  return (
    <section className="hero hero--sites hk-env" ref={root}>
      <CavernScene seed={19} light={[1240, 440]} />
      <div className="wrap hero__wrap">
        <h1 className="hero__title" data-hero-title>Websites for every kind of business.</h1>
        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__lead" data-hero-fade>
              Alongside engineering, I design and build websites: fast, easy to use on a phone, and set up so
              people can sign up, book or buy in a tap. Pick a field to see a working concept.
            </p>
            <div className="hero__actions" data-hero-fade>
              <a
                className="btn btn--primary"
                href="#case-studies"
                onClick={(e) => { e.preventDefault(); scrollToTarget('case-studies', { offset: -20 }); }}
              >
                See the case studies
              </a>
              <Link className="btn btn--ghost" to="/contact">Start a project</Link>
            </div>
            <ul className="hero__points" data-hero-fade>
              <li>Three product case studies with demos</li>
              <li>Seven working concept websites</li>
              <li>AI, fintech, healthcare, travel and more</li>
              <li>Fixed price, agreed up front</li>
            </ul>
          </div>
          <Showcase />
        </div>
      </div>
      <SectionFloor seed={96} />
    </section>
  );
}
