import { projects } from '../../../data/projects';
import { profile } from '../../../data/profile';
import EnvSection from '../../game/EnvSection';
import Relic from '../../game/Relic';
import SectionHead from '../../ui/SectionHead';

/** Detailed project entries, one ornate panel each. */
export default function ProjectList() {
  return (
    <EnvSection className="projects" id="projects" area="forge" seed={650}>
      <div className="wrap">
        <SectionHead title="Projects">Things I've built to compete, to learn, and to see how fast and how correct software can be.</SectionHead>
        <ol className="proj-list">
          {projects.map((p) => (
            <li key={p.id} id={p.id} className="proj" data-reveal="panel">
              <span className="proj__num" aria-hidden="true">{p.numeral}</span>
              <div className="proj__head">
                <p className="proj__meta">{p.meta}</p>
                <h2 className="proj__name">{p.name}</h2>
                <p className="proj__sub">{p.sub}</p>
                <p className="proj__summary">{p.summary}</p>
                <ul className="proj__tags" aria-label="Built with">
                  {p.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div className="proj__detail">
                <p className="proj__label">What I built</p>
                <ul className="proj__points">
                  {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <div className="proj__more" data-reveal="rise">
          <p>More experiments, contest code and smaller tools live on GitHub.</p>
          <a className="btn btn--ghost" href={profile.github.url} target="_blank" rel="noopener">See more on GitHub</a>
        </div>
      </div>
      <Relic id="r2" style={{ left: '3%', bottom: '9%' }} />
    </EnvSection>
  );
}
