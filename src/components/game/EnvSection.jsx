import { useEffect, useMemo, useRef } from 'react';
import { canopy, floor } from '../../lib/scene';
import { useIsSmall } from '../../hooks/useMediaQuery';

/**
 * A page section wrapped in the cavern environment: hanging vines along the
 * top and glowing undergrowth along the bottom. `area` links it to the map.
 */
export default function EnvSection({ as: Tag = 'section', seed = 100, area, className = '', top = true, bottom = true, children, ...rest }) {
  const small = useIsSmall();
  const topSvg = useMemo(() => (top ? canopy(seed, small) : ''), [seed, small, top]);
  const bottomSvg = useMemo(() => (bottom ? floor(seed + 50, small) : ''), [seed, small, bottom]);
  const root = useRef(null);
  usePauseOffscreen(root);

  return (
    <Tag ref={root} className={`hk-env ${className}`} data-area={area} {...rest}>
      {top && (
        <div className="hk-canopy" aria-hidden="true">
          <svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMin slice" dangerouslySetInnerHTML={{ __html: topSvg }} />
        </div>
      )}
      {children}
      {bottom && <FloorSvg svg={bottomSvg} />}
    </Tag>
  );
}

/**
 * Pauses the scenery animations (swaying vines, sprouts, drips) while the
 * section is off screen, so only what you can see is being animated.
 */
export function usePauseOffscreen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-off', !e.isIntersecting), { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

function FloorSvg({ svg }) {
  return (
    <div className="hk-floor" aria-hidden="true">
      <svg viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

/**
 * Just the roots-and-sprouts ground, for headers that are not EnvSections.
 * The roots spill over the bottom edge so the next section's vines hang from them.
 */
export function SectionFloor({ seed = 100 }) {
  const small = useIsSmall();
  const svg = useMemo(() => floor(seed, small), [seed, small]);
  return <FloorSvg svg={svg} />;
}
