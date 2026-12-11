import { useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { skills } from '../data/about';
import { projects } from '../data/projects';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import { journey } from '../data/experience';
import { islands } from '../lib/islands';
import World from '../components/world/World';
import SectionHead from '../components/ui/SectionHead';
import Facts from '../components/ui/Facts';

function ExperiencePage() {
  const root = useRef(null);
  usePageMeta('Experience', "Harshvardhan Singh Chauhan's experience: Windflow.ai, Climitra, Past Perfect, campus leadership and skills.");
  useMotion(root);
  return (
    <div ref={root}>
      <World title="Experience" scene={islands} chapters={journey}>
        <p>Five islands, one for each chapter so far. Scroll to fly through them, or pick one.</p>
      </World>
      <section className="section wrap" id="skills">
        <SectionHead title="Skills" />
        <Facts rows={skills} />
      </section>
    </div>
  );
}

/** Project write-ups used to live here, so old links like /experience#paypilot move on. */
export default function Experience() {
  const { hash } = useLocation();
  const moved = hash === '#projects' ? '#engineering' : projects.some((p) => `#${p.id}` === hash) && hash;
  return moved ? <Navigate to={`/projects${moved}`} replace /> : <ExperiencePage />;
}
