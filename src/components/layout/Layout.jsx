import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { initSmoothScroll, scrollToTarget } from '../../lib/scroll';
import { ScrollTrigger } from '../../lib/motion';
import { initCorruption } from '../../lib/corruption';
import SceneDefs from '../game/SceneDefs';
import Backdrop from '../game/Backdrop';
import Spores from '../game/Spores';
import GameLayer from '../game/GameLayer';
import ScrollProgress from './ScrollProgress';
import Nav from './Nav';
import Footer from './Footer';
import Loader from './Loader';
import AreaTracker from './AreaTracker';

/** Frame shared by every page: scenery, nav, footer and the game layer. */
export default function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => { initSmoothScroll(); initCorruption(); }, []);

  // New page: start at the top, or at the section named in the URL hash.
  // Pages load on demand, so wait (briefly) for the target to exist.
  useEffect(() => {
    const id = hash.slice(1);
    let tries = 0;
    let t = 0;
    const go = () => {
      const el = id && document.getElementById(id);
      if (id && !el && tries++ < 30) { t = setTimeout(go, 50); return; }
      ScrollTrigger.refresh();
      if (el) scrollToTarget(el, { immediate: true, offset: -70 });
      else scrollToTarget(0, { immediate: true });
    };
    t = setTimeout(go, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SceneDefs />
      <Backdrop />
      <Spores />
      <Loader />
      <ScrollProgress />
      <Nav />
      <main id="main" key={pathname} className="page">
        <Suspense fallback={<div className="page-wait" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <GameLayer />
      <AreaTracker />
    </>
  );
}
