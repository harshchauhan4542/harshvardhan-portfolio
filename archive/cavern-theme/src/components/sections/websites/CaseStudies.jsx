import { caseStudies } from '../../../data/caseStudies';
import EnvSection from '../../game/EnvSection';
import SectionHead from '../../ui/SectionHead';
import Relic from '../../game/Relic';

/** Featured product case studies: narrated demo video beside the story and key numbers. */
export default function CaseStudies() {
  return (
    <EnvSection className="cases" id="case-studies" area="archive" seed={540}>
      <div className="wrap">
        <SectionHead title="Featured case studies">
          Three products I designed and built on my own. Watch the two-minute demo, then read how each decision was made.
        </SectionHead>
        <ol className="cases__list">
          {caseStudies.map((c, n) => (
            <li key={c.id} id={c.id} className={`case${n % 2 ? ' case--flip' : ''}`} data-reveal="panel">
              <figure className="case__media" data-reveal="media">
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={c.poster}
                  aria-label={`${c.name} product demo with voiceover, ${c.duration}`}
                >
                  <source src={c.video} type="video/mp4" />
                </video>
                <figcaption>Narrated demo · {c.duration}</figcaption>
              </figure>
              <div className="case__body">
                <p className="case__meta">{c.meta}</p>
                <h3 className="case__name">{c.name}</h3>
                <p className="case__title">{c.title}</p>
                <p className="case__summary">{c.summary}</p>
                <p className="case__role"><span>Role</span>{c.role}</p>
                <div className="case__actions">
                  <a className="btn btn--primary" href={c.url} target="_blank" rel="noopener">Read the case study</a>
                  {c.live && <a className="btn btn--ghost" href={c.live} target="_blank" rel="noopener">Try the live app</a>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <Relic id="r4" style={{ left: '3%', bottom: '8%' }} />
    </EnvSection>
  );
}
