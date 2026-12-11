import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, prefersReducedMotion } from '../../lib/motion';

const ROUTES = ['/', '/projects', '/experience', '/contact'];
const BANDS = 7;

/** Page transition: bands of colour blow across, and the next page is behind them. */
export default function Gust() {
  const root = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const here = useRef(pathname);
  here.current = pathname;
  // useNavigate returns a new function on every route change; a ref keeps the
  // effect below from restarting (and killing the animation) halfway through
  const go = useRef(navigate);
  go.current = navigate;

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const bands = [...root.current.children];
    const order = { each: 0.045, from: 'random' };
    let tl = null;
    const onClick = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href);
      if (url.origin !== window.location.origin || !ROUTES.includes(url.pathname) || url.pathname === here.current) return;
      e.preventDefault(); e.stopPropagation();
      if (tl?.isActive()) return;
      const to = url.pathname + url.hash;
      tl = gsap.timeline()
        .set(root.current, { visibility: 'visible' })
        .fromTo(bands, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.38, ease: 'power3.in', stagger: order })
        .call(() => go.current(to))
        .set(bands, { transformOrigin: '100% 50%' }, '+=0.16')
        .to(bands, { scaleX: 0, duration: 0.5, ease: 'power3.out', stagger: order })
        .set(root.current, { visibility: 'hidden' });
    };
    document.addEventListener('click', onClick, true); // before React Router's own handler
    return () => { document.removeEventListener('click', onClick, true); tl?.kill(); };
  }, []);

  return <div className="gust" ref={root} aria-hidden="true">{Array.from({ length: BANDS }, (_, i) => <i key={i} />)}</div>;
}
