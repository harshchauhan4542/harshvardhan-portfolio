import { useRef } from 'react';
import { experience } from '../../../data/experience';
import { gsap, useGSAP, prefersReducedMotion } from '../../../lib/motion';
import EnvSection from '../../game/EnvSection';
import SectionHead from '../../ui/SectionHead';

/** Timeline of roles. The route line draws itself as you scroll. */
export default function Experience() {
  const root = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.steps', start: 'top 85%', end: 'bottom 55%', scrub: 0.6 } });
    tl.fromTo('.route__ink', { strokeDasharray: 960, strokeDashoffset: 960 }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
    gsap.utils.toArray('.step').forEach((s, i) => tl.from(s, { opacity: 0.18, duration: 0.18, ease: 'none' }, i * 0.22 + 0.04));
  }, { scope: root });

  return (
    <EnvSection className="process" id="experience" area="path" seed={320}>
      <div className="wrap" ref={root}>
        <SectionHead title="Experience">Where I've worked, what I've started, and where I'm headed next.</SectionHead>
        <div className="route" aria-hidden="true">
          <svg className="route__line" viewBox="0 0 1000 40" preserveAspectRatio="none">
            <path d="M20 20H980" className="route__base" />
            <path d="M20 20H980" className="route__ink" />
          </svg>
          <span className="route__end route__end--a">A</span>
          <span className="route__end route__end--b">B</span>
        </div>
        <ol className="steps">
          {experience.map((e) => (
            <li className="step" key={e.org}>
              <span className="step__num">{e.when}</span>
              <h3>{e.org}</h3>
              <p className="step__role">{e.role}</p>
              <p>{e.text}</p>
            </li>
          ))}
        </ol>
        <p className="route__legend"><span>A</span> Joined IIT Kharagpur, 2023 <span>B</span> What's next</p>
      </div>
    </EnvSection>
  );
}
