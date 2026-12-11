import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { machines } from '../lib/machines';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import SectionHead from '../components/ui/SectionHead';
import World from '../components/world/World';
import Products from '../components/work/Products';
import Websites from '../components/work/Websites';

const chapters = projects.map((p) => ({ ...p, org: p.name, role: p.sub, place: p.meta }));

export default function Projects() {
  const root = useRef(null);
  usePageMeta('Projects', 'Engineering projects, products and websites by Harshvardhan Singh Chauhan: PayPilot, entity resolution, Synthetic-Bull, Pinpitch, CampusFest Growth Center, Aangan and more.');
  useMotion(root);
  return (
    <div ref={root}>
      <World id="engineering" title="Projects" className="world--machines" scene={machines} chapters={chapters}>
        <p>Four engineering projects, each rebuilt as a small working machine. Scroll to visit them, or pick one.</p>
        <p>Further down: <Link to="/projects#case-studies">products</Link> and <Link to="/projects#concepts">websites</Link>.</p>
      </World>
      <section className="section wrap" id="case-studies">
        <SectionHead title="Products">Designed and built from the first sketch to launch. Each has a case study and a two-minute narrated demo.</SectionHead>
        <Products />
      </section>
      <section className="section wrap" id="concepts">
        <SectionHead title="Websites">Working sample sites for businesses that don't exist, each a possible starting point for yours. Open any of them and click around.</SectionHead>
        <Websites />
        <p className="after">Contest code and smaller tools are <a className="link" href={profile.github.url} target="_blank" rel="noopener">on GitHub</a>.</p>
      </section>
    </div>
  );
}
