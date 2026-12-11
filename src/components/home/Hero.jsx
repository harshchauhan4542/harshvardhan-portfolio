import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../../data/profile';
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '../../lib/motion';
import ParticleStage from '../figures/ParticleStage';

const SHAPES = ['glider', 'network', 'exchange', 'website'];
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);

/**
 * Home header. The particles start as a glider and, as you scroll, rebuild
 * into one shape for each thing in the headline.
 */
export default function Hero() {
  const root = useRef(null);
  const progress = useRef(0);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const scenes = [...root.current.querySelectorAll('.scene')];
    const show = (raw) => {
      const i = Math.min(Math.floor(raw), SHAPES.length - 2);
      progress.current = i + ease(clamp((raw - i - 0.12) / 0.7)); // hold each shape a moment
      scenes.forEach((el, n) => {
        const d = raw - n;
        const o = n === scenes.length - 1 && d > 0 ? 1 : clamp(1 - (Math.abs(d) - 0.2) / 0.22);
        el.style.opacity = o;
        el.style.visibility = o === 0 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(${-d * 90}px, 0, 0)`;
      });
    };
    show(0);
    ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => show(Math.min(3, s.progress * 3.25)),
      onRefresh: (s) => show(Math.min(3, s.progress * 3.25)),
    });
  }, { scope: root });

  return (
    <section className="hero" ref={root}>
      <div className="hero__view">
        <ParticleStage shapes={SHAPES} progress={progress} />
        <div className="wrap hero__scenes">
          <div className="scene">
            <h1 data-hero-title="">{profile.headline}</h1>
            <p className="lead" data-hero-fade="">{profile.intro}</p>
            <div className="actions" data-hero-fade="">
              <Link className="btn btn--light" to="/projects">See my projects</Link>
              <a className="btn btn--outline" href={profile.resume} target="_blank" rel="noopener">View my resume</a>
            </div>
          </div>
          {profile.builds.map((b) => (
            <div className="scene" key={b.title}>
              <h2>{b.title}</h2>
              <p className="lead">{b.text}</p>
              <Link className="link" to={b.to}>{b.cta}</Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
