import { useGame } from '../../context/GameContext';

export default function SoundToggle() {
  const { soundOn, toggleSound } = useGame();
  return (
    <button
      className="hk-sound"
      type="button"
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Mute music' : 'Play music'}
      onClick={toggleSound}
    >
      <svg className="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M17 9l4 6M21 9l-4 6" /></svg>
      <svg className="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>
    </button>
  );
}
