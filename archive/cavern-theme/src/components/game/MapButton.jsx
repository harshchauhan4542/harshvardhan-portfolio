import { useGame } from '../../context/GameContext';

export default function MapButton() {
  const { setMapOpen } = useGame();
  return (
    <button className="hk-sound" type="button" aria-label="Open the map (M)" onClick={() => setMapOpen(true)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></svg>
    </button>
  );
}
