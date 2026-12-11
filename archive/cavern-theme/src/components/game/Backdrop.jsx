import { useMemo } from 'react';
import { backdrop } from '../../lib/scene';
import { useIsSmall } from '../../hooks/useMediaQuery';

/**
 * Fixed scenery behind the whole site. Its colours, and the toxic haze over
 * it, follow the scroll depth (--corrupt).
 */
export default function Backdrop() {
  const small = useIsSmall();
  const svg = useMemo(() => backdrop(), []);
  return (
    <>
      {!small && (
        <>
          <div className="hk-backdrop" aria-hidden="true">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </>
      )}
      <div className="hk-miasma" aria-hidden="true">
        <span className="hk-miasma__orb hk-miasma__orb--a" />
        <span className="hk-miasma__orb hk-miasma__orb--b" />
        <span className="hk-miasma__orb hk-miasma__orb--c" />
      </div>
    </>
  );
}
