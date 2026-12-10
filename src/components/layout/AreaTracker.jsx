import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AREAS } from '../../data/game';
import { useGame } from '../../context/GameContext';

/**
 * Works out which area of the map the visitor is in (the last section whose
 * top has passed 45% of the screen) and marks it as visited.
 */
export default function AreaTracker() {
  const { pathname } = useLocation();
  const { introDone, discover, setCurrentArea } = useGame();

  useEffect(() => {
    const areas = AREAS.filter((a) => a.page === pathname);
    if (!areas.length) return undefined;
    let raf = 0;
    const check = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let cur = areas[0];
      areas.forEach((a) => {
        const el = document.querySelector(`[data-area="${a.id}"]`);
        if (el && el.getBoundingClientRect().top <= line) cur = a;
      });
      setCurrentArea(cur.id);
      if (introDone) discover(cur.id);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    const t = setTimeout(check, 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname, introDone, discover, setCurrentArea]);

  return null;
}
