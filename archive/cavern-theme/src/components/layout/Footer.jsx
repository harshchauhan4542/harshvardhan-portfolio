import { Link } from 'react-router-dom';
import { profile } from '../../data/profile';
import { useClock } from '../../hooks/useClock';
import { scrollToTarget } from '../../lib/scroll';

export default function Footer() {
  const time = useClock();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <p className="footer__pitch">{profile.footerPitch}</p>
          <div className="footer__navs">
            <nav className="footer__links" aria-label="Pages">
              <Link to="/">About</Link>
              <Link to="/experience">Experience</Link>
              <Link to="/projects">Projects</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <nav className="footer__links" aria-label="Elsewhere">
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={`https://api.whatsapp.com/send?phone=${profile.whatsappNumber}`} target="_blank" rel="noopener">WhatsApp</a>
              <a href={profile.linkedin.url} target="_blank" rel="noopener">LinkedIn</a>
              <a href={profile.github.url} target="_blank" rel="noopener">GitHub</a>
              <a href={profile.resume} target="_blank" rel="noopener">Resume</a>
            </nav>
          </div>
        </div>
        <p className="footer__emblem" aria-hidden="true">
          <img src="/assets/name-emblem-960.webp" srcSet="/assets/name-emblem-640.webp 640w, /assets/name-emblem-960.webp 960w, /assets/name-emblem.webp 1600w" sizes="(max-width: 1100px) 100vw, 1100px" alt="" width="1600" height="561" loading="lazy" decoding="async" />
        </p>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>India, <time>{time}</time> IST</span>
          <button type="button" className="footer__top-btn" onClick={() => scrollToTarget(0)}>Back to top</button>
        </div>
      </div>
    </footer>
  );
}
