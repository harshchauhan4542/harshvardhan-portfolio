import { Link } from 'react-router-dom';
import EnvSection from '../../game/EnvSection';
import SectionHead from '../../ui/SectionHead';

const DOORS = [
  { to: '/experience', num: 'I', title: 'Experience', text: 'Where I have worked, plus the projects: AI agents that pay safely, 10-million-record matching and a fast trading exchange.', cta: 'Walk the road' },
  { to: '/projects', num: 'II', title: 'Projects', text: 'Working concept websites across AI, fintech, healthcare, travel, food, interiors and education. Open any of them and click around.', cta: 'Enter the Gallery' },
  { to: '/contact', num: 'III', title: 'Contact', text: 'Internships, roles, collaborations or a website for your business. I usually reply within a day.', cta: 'Light the lantern' },
];

/** Three doors leading to the other pages. */
export default function Paths() {
  return (
    <EnvSection className="paths" seed={540} bottom={false}>
      <div className="wrap">
        <SectionHead title="Where to next?">Three paths lead deeper in. Pick one, or open the map with <kbd>M</kbd>.</SectionHead>
        <ul className="doors" data-reveal="stagger">
          {DOORS.map((d) => (
            <li key={d.to}>
              <Link className="door" to={d.to}>
                <span className="door__arch" aria-hidden="true">
                  <svg viewBox="0 0 120 150" data-reveal="draw">
                    <path className="door__frame" d="M10 148V62C10 30 33 6 60 6s50 24 50 56v86" />
                    <path className="door__inner" d="M24 148V66c0-24 16-44 36-44s36 20 36 44v82" />
                    <path className="door__key" d="M60 30l6 8-6 8-6-8z" />
                  </svg>
                  <span className="door__num">{d.num}</span>
                </span>
                <span className="door__text">
                  <span className="door__title">{d.title}</span>
                  <span className="door__desc">{d.text}</span>
                  <span className="door__cta">{d.cta} <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </EnvSection>
  );
}
