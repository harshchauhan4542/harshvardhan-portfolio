import { useState } from 'react';
import { useGame } from '../../context/GameContext';

/** A hidden, collectable relic. Place it inside a positioned section. */
export default function Relic({ id, style }) {
  const { relics, collectRelic } = useGame();
  const [taking, setTaking] = useState(false);
  if (relics.includes(id) && !taking) return null;
  return (
    <button
      type="button"
      className={`hk-relic${taking ? ' is-taken' : ''}`}
      style={style}
      aria-label="A hidden relic. Collect it"
      disabled={taking}
      onClick={() => {
        setTaking(true);
        collectRelic(id);
        setTimeout(() => setTaking(false), 900);
      }}
    >
      <svg viewBox="0 0 24 32" aria-hidden="true">
        <path className="shard" d="M12 1l8 11-8 19-8-19z" />
        <path className="facet" d="M12 1v30M4 12h16" />
      </svg>
    </button>
  );
}
