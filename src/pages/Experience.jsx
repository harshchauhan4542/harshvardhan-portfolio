import { useRef } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReveal } from '../hooks/useReveal';
import { scrollToTarget } from '../lib/scroll';
import PageHero from '../components/ui/PageHero';
import RoleList from '../components/sections/experience/RoleList';
import BigLine from '../components/ui/BigLine';

export default function Experience() {
  const root = useRef(null);
  usePageMeta('Experience & Projects', "Harshvardhan Singh Chauhan's experience and projects: Windflow.ai, Climitra, Past Perfect, PayPilot, entity resolution, Synthetic-Bull and the Goldman Sachs Quant Hackathon.");
  useReveal(root);
  return (
    <div ref={root}>
      <PageHero
        seed={31}
        eyebrow="The Long Road"
        title="Experience"
        lead="Where I've worked, what I've started, and the things I've built along the way, in full."
      >
        <div className="page-hero__actions" data-hero-fade>
          <a
            className="btn btn--primary"
            href="#roles"
            onClick={(e) => { e.preventDefault(); scrollToTarget('roles', { offset: -40 }); }}
          >
            Read the details
          </a>
          <a
            className="btn btn--ghost"
            href="#projects"
            onClick={(e) => { e.preventDefault(); scrollToTarget('projects', { offset: -40 }); }}
          >
            See the projects
          </a>
        </div>
      </PageHero>
      <RoleList />
      <BigLine text="Built to ship" />
    </div>
  );
}
