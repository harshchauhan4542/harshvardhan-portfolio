import { statement } from '../../../data/profile';
import EnvSection from '../../game/EnvSection';
import Relic from '../../game/Relic';

export default function Statement() {
  const label = `${statement.equation.join(', ')}: ${statement.result}`;
  return (
    <EnvSection className="statement" id="statement" area="hall" seed={210}>
      <div className="wrap">
        <h2 className="statement__title" data-reveal="chars">{statement.title}</h2>
        <div className="statement__grid">
          <p className="statement__body" data-reveal="rise">{statement.body}</p>
          <p className="equation" aria-label={label} data-reveal="equation">
            {statement.equation.map((w, i) => (
              <span key={w} className="equation__part">
                <span>{w}</span>
                {i < statement.equation.length - 1 && <b aria-hidden="true">+</b>}
              </span>
            ))}
            <span className="equation__result">{statement.result}</span>
          </p>
        </div>
      </div>
      <Relic id="r1" style={{ right: '6%', top: '14%' }} />
    </EnvSection>
  );
}
