import { useRef } from 'react';
import { profile } from '../data/profile';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import PageHead from '../components/ui/PageHead';
import SectionHead from '../components/ui/SectionHead';
import CaseStack from '../components/work/CaseStack';
import Engineering from '../components/work/Engineering';
import Concepts from '../components/work/Concepts';

export default function Projects() {
  const root = useRef(null);
  usePageMeta('Projects', 'Products, engineering projects and websites by Harshvardhan Singh Chauhan: Pinpitch, CampusFest Growth Center, Aangan, PayPilot, Synthetic-Bull, entity resolution and more.');
  useMotion(root);
  return (
    <div ref={root}>
      <PageHead shape="website" title="Projects">
        Three products, four engineering systems and seven concept websites. Each product has a two-minute narrated demo.
      </PageHead>
      <section className="wrap after-head" id="case-studies">
        <CaseStack />
      </section>
      <section className="section section--night" id="engineering">
        <div className="wrap">
          <SectionHead title="Engineering">Built to compete, to learn, and to see how fast and how correct software can be.</SectionHead>
          <Engineering />
          <p className="after">More experiments, contest code and smaller tools are <a className="link" href={profile.github.url} target="_blank" rel="noopener">on GitHub</a>.</p>
        </div>
      </section>
      <section className="section" id="concepts">
        <div className="wrap">
          <SectionHead title="Concept websites">
            Working sample sites for businesses that don't exist, each one a possible starting point for yours. Open any of them and click around.
          </SectionHead>
        </div>
        <Concepts />
      </section>
    </div>
  );
}
