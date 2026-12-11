import { lazy, Suspense, useEffect, useState } from 'react';
import { useGame } from '../../context/GameContext';
import Toasts from './Toasts';

// The map's code is only fetched the first time it is opened.
const GameMap = lazy(() => import('./GameMap'));

/** Everything that floats above the page: the map and toasts. */
export default function GameLayer() {
  const { mapOpen } = useGame();
  const [wanted, setWanted] = useState(false);
  useEffect(() => { if (mapOpen) setWanted(true); }, [mapOpen]);
  return (
    <>
      {wanted && <Suspense fallback={null}><GameMap /></Suspense>}
      <Toasts />
    </>
  );
}
