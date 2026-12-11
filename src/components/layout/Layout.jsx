import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { initSmoothScroll, scrollToTarget } from '../../lib/scroll';
import { ScrollTrigger } from '../../lib/motion';
import Nav from './Nav';
import Footer from './Footer';
import Gust from './Gust';

/** Frame shared by every page. */
export default function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => { initSmoothScroll(); }, []);

  // New page: start at the top, or at the section named in the URL hash.
  // Pages load on demand, so wait (briefly) for the target to exist.
  useEffect(() => {
    const id = hash.slice(1);
    let tries = 0;
    let t = 0;
    const go = () => {
      const el = id && document.getElementById(id);
      if (id && !el && tries++ < 40) { t = setTimeout(go, 50); return; }
      ScrollTrigger.refresh();
      if (el) scrollToTarget(el, { immediate: true, offset: el.dataset.stop ? 0 : -80 });
      else scrollToTarget(0, { immediate: true });
    };
    t = setTimeout(go, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" key={pathname} tabIndex={-1}>
        <Suspense fallback={<div className="page-wait" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Gust />
    </>
  );
}
