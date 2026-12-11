import { useRef } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReveal } from '../hooks/useReveal';
import Hero from '../components/sections/home/Hero';
import Statement from '../components/sections/home/Statement';
import Experience from '../components/sections/home/Experience';
import About from '../components/sections/home/About';
import Paths from '../components/sections/home/Paths';
import BigLine from '../components/ui/BigLine';

/** The first page is all about me: who I am, what I've done, where to go next. */
export default function Home() {
  const root = useRef(null);
  usePageMeta(null, 'Harshvardhan Singh Chauhan: engineer at IIT Kharagpur building AI systems, low-latency software and websites.');
  useReveal(root);
  return (
    <div ref={root}>
      <Hero />
      <Statement />
      <Experience />
      <About />
      <Paths />
      <BigLine />
    </div>
  );
}
