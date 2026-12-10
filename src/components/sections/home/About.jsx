import { about } from '../../../data/about';
import { profile } from '../../../data/profile';
import EnvSection from '../../game/EnvSection';

export default function About() {
  return (
    <EnvSection className="about" id="about" area="rest" seed={430}>
      <div className="wrap about__grid">
        <h2 className="about__title" data-reveal="chars">{about.title}</h2>
        <p className="about__lead" data-reveal="rise">{about.lead}</p>
        <div className="about__body">
          {about.groups.map((g) => (
            <div className="spec-group" key={g.heading} data-reveal="rise">
              <h3 className="spec-group__title">{g.heading}</h3>
              <dl className="spec">
                {g.rows.map(([dt, dd]) => (
                  <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>
                ))}
              </dl>
            </div>
          ))}
          <p className="about__more">{about.more}</p>
          <div className="about__actions">
            <a className="btn btn--primary" href={profile.resume} target="_blank" rel="noopener">View my resume</a>
            <a className="btn btn--ghost" href={profile.resume} download>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
              Download PDF
            </a>
          </div>
        </div>
      </div>
    </EnvSection>
  );
}
