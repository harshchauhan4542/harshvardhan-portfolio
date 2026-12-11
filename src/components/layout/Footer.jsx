import { Link, useLocation } from 'react-router-dom';
import { profile } from '../../data/profile';
import WindName from '../ui/WindName';

export default function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="footer">
      <div className="wrap">
        {pathname !== '/contact' && (
          <div className="footer__ask">
            <h2>Hiring, or have something to build?</h2>
            <p>Send me a message. I usually reply within a day.</p>
            <div className="actions">
              <Link className="btn btn--light" to="/contact">Get in touch</Link>
              <a className="btn btn--outline" href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
          </div>
        )}
        <WindName text={profile.shortName} />
        <div className="footer__end">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <nav aria-label="Elsewhere">
            <a href={profile.linkedin.url} target="_blank" rel="noopener">LinkedIn</a>
            <a href={profile.github.url} target="_blank" rel="noopener">GitHub</a>
            <a href={profile.whatsapp} target="_blank" rel="noopener">WhatsApp</a>
            <a href={profile.resume} target="_blank" rel="noopener">Resume</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
