import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { profile } from '../../data/profile';
import { lockScroll } from '../../lib/scroll';
import ThemeToggle from './ThemeToggle';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/experience', label: 'Experience' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();

  // Solid background once past the page's blue header; hide while scrolling down, show on the way up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // the home page's two full-screen scenes follow each other, so the last one counts
      const top = [...document.querySelectorAll('.hero, .dawn, .world, .page-head')].pop();
      setScrolled(top ? top.getBoundingClientRect().bottom < 72 : y > 12);
      if (Math.abs(y - lastY.current) > 4) { setHidden(y > lastY.current && y > 480); lastY.current = y; }
    };
    onScroll();
    const t = setTimeout(onScroll, 300); // again once the new page is in place
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll); };
  }, [pathname]);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 920px)');
    const onChange = (e) => { if (e.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => { lockScroll(false); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const cls = ['nav', (scrolled || open) && 'is-solid', hidden && !open && 'is-hidden'].filter(Boolean).join(' ');
  return (
    <header className={cls}>
      <div className="wrap nav__bar">
        <Link className="nav__name" to="/">{profile.name}</Link>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          <a href={profile.resume} target="_blank" rel="noopener">Resume</a>
        </nav>
        <ThemeToggle />
        <Link className="btn btn--small nav__cta" to="/contact">Get in touch</Link>
        <button ref={toggleRef} className="nav__toggle" type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div className="menu" id="mobile-menu" hidden={!open}>
        <nav className="wrap" aria-label="Mobile">
          {[...LINKS, { to: '/contact', label: 'Contact' }].map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          <a href={profile.resume} target="_blank" rel="noopener">Resume</a>
        </nav>
      </div>
    </header>
  );
}
