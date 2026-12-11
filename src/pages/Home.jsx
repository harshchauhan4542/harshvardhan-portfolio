import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { about } from '../data/about';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import Hero from '../components/home/Hero';
import Sunrise from '../components/home/Sunrise';
import FlightPath from '../components/home/FlightPath';
import FlowField from '../components/figures/FlowField';
import SectionHead from '../components/ui/SectionHead';
import Facts from '../components/ui/Facts';

export default function Home() {
  const root = useRef(null);
  usePageMeta(null, 'Harshvardhan Singh Chauhan: engineer at IIT Kharagpur building AI systems, low-latency software and websites.');
  useMotion(root);
  return (
    <div ref={root}>
      <Hero />

      <Sunrise />

      <section className="section section--sky">
        <div className="wrap">
          <SectionHead title="Flight path so far" />
          <FlightPath />
          <Link className="btn" to="/experience">See my full experience</Link>
        </div>
      </section>

      <section className="wing" id="about" data-flow-host="">
        <div className="wrap wing__text">
          <h2>{about.title}</h2>
          <p>{about.lead}</p>
          <p>{about.more}</p>
        </div>
        <FlowField />
      </section>
      <section className="section wrap">
        <Facts rows={about.facts} />
      </section>
    </div>
  );
}
