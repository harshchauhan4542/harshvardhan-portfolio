import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { profile } from '../../data/profile';
import { lockScroll } from '../../lib/scroll';
import SoundToggle from '../game/SoundToggle';
import ThemeToggle from './ThemeToggle';
import MapButton from '../game/MapButton';

const LINKS = [
  { to: '/', label: 'About', end: true },
  { to: '/experience', label: 'Experience' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();

  // Solid background once scrolled; hide while scrolling down, show on the way up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setHidden(y > lastY.current && y > 480);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu on navigation and when the screen grows to desktop width.
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 992px)');
    const onChange = (e) => { if (e.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    lockScroll(open);
    document.documentElement.classList.toggle('nav-open', open);
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const cls = ['nav', (scrolled || open) && 'is-scrolled', hidden && !open && 'is-hidden'].filter(Boolean).join(' ');

  return (
    <header className={cls}>
      <div className="nav__inner">
        <Link className="logo" to="/" aria-label="Harshvardhan, home">
          <img className="logo__name" src="/assets/name-text-480.webp" srcSet="/assets/name-text-480.webp 480w, /assets/name-text.webp 1000w" sizes="240px" alt="" width="1000" height="106" />
        </Link>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
          <a href={profile.resume} target="_blank" rel="noopener">Resume</a>
        </nav>
        <div className="nav__tools">
          <MapButton />
          <SoundToggle />
          <ThemeToggle />
        </div>
        <Link className="btn btn--primary btn--sm nav__cta" to="/contact">Get in touch</Link>
        <button
          ref={toggleRef}
          className="nav__toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav__toggle-label">{open ? 'Close' : 'Menu'}</span>
          <span className="nav__toggle-icon" aria-hidden="true" />
        </button>
      </div>
      <div className="menu" id="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile">
          {LINKS.map((l, i) => (
            <NavLink key={l.to} to={l.to} end={l.end} style={{ '--i': i }}>
              <span className="menu__num" aria-hidden="true">{['I', 'II', 'III', 'IV'][i]}</span>
              {l.label}
            </NavLink>
          ))}
          <a href={profile.resume} target="_blank" rel="noopener" style={{ '--i': 4 }}>
            <span className="menu__num" aria-hidden="true">V</span>Resume
          </a>
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.phoneHref}>{profile.phone}</a>
        </div>
      </div>
    </header>
  );
}
