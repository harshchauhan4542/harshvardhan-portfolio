import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS, AREAS, RELIC_COUNT } from '../data/game';
import { loadList, saveList } from '../lib/storage';
import { setSound, sfx } from '../lib/audio';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [visited, setVisited] = useState(() => loadList('session', 'hk-visited'));
  const [relics, setRelics] = useState(() => loadList('local', 'hk-relics'));
  const [earned, setEarned] = useState(() => loadList('local', 'hk-ach'));
  const [toasts, setToasts] = useState([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [currentArea, setCurrentArea] = useState('gate');
  const [introDone, setIntroDone] = useState(false);
  const toastId = useRef(0);
  const earnedRef = useRef(earned);

  const toast = useCallback((title, text, kind = 'relic') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, title, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'ach' ? 6000 : 3400);
  }, []);

  const achieve = useCallback((id) => {
    if (earnedRef.current.includes(id)) return;
    earnedRef.current = [...earnedRef.current, id];
    setEarned(earnedRef.current);
    saveList('local', 'hk-ach', earnedRef.current);
    setTimeout(() => sfx('achieve'), 150);
    toast(`Achievement: ${ACHIEVEMENTS[id].title}`, ACHIEVEMENTS[id].text, 'ach');
  }, [toast]);

  const visitedRef = useRef(visited);
  const relicsRef = useRef(relics);

  // Marks an area as visited (for the map and the Explorer achievement).
  const discover = useCallback((id) => {
    if (visitedRef.current.includes(id)) return;
    visitedRef.current = [...visitedRef.current, id];
    setVisited(visitedRef.current);
    saveList('session', 'hk-visited', visitedRef.current);
    if (visitedRef.current.length === AREAS.length) setTimeout(() => achieve('explorer'), 2800);
  }, [achieve]);

  const collectRelic = useCallback((id) => {
    if (relicsRef.current.includes(id)) return;
    relicsRef.current = [...relicsRef.current, id];
    setRelics(relicsRef.current);
    saveList('local', 'hk-relics', relicsRef.current);
    sfx('collect');
    toast('Relic found', `${relicsRef.current.length} of ${RELIC_COUNT} hidden relics collected.`, 'relic');
    if (relicsRef.current.length === RELIC_COUNT) setTimeout(() => achieve('seeker'), 1400);
  }, [toast, achieve]);

  const soundRef = useRef(false);
  const toggleSound = useCallback(() => {
    soundRef.current = setSound(!soundRef.current);
    setSoundOn(soundRef.current);
  }, []);

  // Any way of reaching out earns the Messenger achievement.
  useEffect(() => {
    const onClick = (e) => {
      if (e.target.closest?.('[data-send], a[href^="mailto:"], a[href^="tel:"], a[href*="whatsapp"]')) achieve('messenger');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [achieve]);

  const value = useMemo(() => ({
    visited, relics, earned, toasts, mapOpen, soundOn, currentArea, introDone,
    discover, collectRelic, achieve, toast, toggleSound, setMapOpen, setCurrentArea, setIntroDone, sfx,
  }), [visited, relics, earned, toasts, mapOpen, soundOn, currentArea, introDone,
    discover, collectRelic, achieve, toast, toggleSound]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
  return ctx;
}
