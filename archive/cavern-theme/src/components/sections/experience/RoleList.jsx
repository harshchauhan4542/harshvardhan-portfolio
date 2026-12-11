import { roles, leadership } from '../../../data/experience';
import EnvSection from '../../game/EnvSection';
import SectionHead from '../../ui/SectionHead';
import ProjectList from '../projects/ProjectList';

/** Every role in full, then the projects, then leadership and campus roles. */
export default function RoleList() {
  return (
    <>
      <EnvSection className="projects" id="roles" area="trail" seed={540}>
        <div className="wrap">
          <SectionHead title="Work">Internships and the company I co-founded.</SectionHead>
          <ol className="proj-list">
            {roles.map((r) => (
              <li key={r.id} id={r.id} className="proj" data-reveal="panel">
                <span className="proj__num" aria-hidden="true">{r.numeral}</span>
                <div className="proj__head">
                  <p className="proj__meta">{r.when} · {r.place}</p>
                  <h2 className="proj__name">{r.org}</h2>
                  <p className="proj__sub">{r.role}</p>
                  <p className="proj__summary">{r.summary}</p>
                  <ul className="proj__tags" aria-label="Skills used">
                    {r.tags.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </div>
                <div className="proj__detail">
                  <p className="proj__label">What I did</p>
                  <ul className="proj__points">
                    {r.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </EnvSection>

      <ProjectList />

      <EnvSection className="lead" id="leadership" area="council" seed={560}>
        <div className="wrap">
          <div className="lead__head" data-reveal="rise">
            <p className="eyebrow">Beyond work</p>
            <h2 className="lead__title">Leadership &amp; campus</h2>
          </div>
          <ul className="lead__grid" data-reveal="stagger">
            {leadership.map((l) => (
              <li key={l.org} className="lead__item">
                <p className="lead__role">{l.role}</p>
                <h3 className="lead__org">{l.org}</h3>
                <p className="lead__text">{l.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </EnvSection>
    </>
  );
}
