import { useGame } from '../../context/GameContext';

const icons = {
  ach: <><circle cx="12" cy="12" r="9" /><path d="M12 6l1.8 4 4.2.4-3.2 2.8 1 4.2L12 15.2 8.2 17.4l1-4.2L6 10.4l4.2-.4z" /></>,
  relic: <path d="M12 2l7 9-7 11-7-11z" />,
};

/** Relic and achievement notifications. */
export default function Toasts() {
  const { toasts } = useGame();
  return (
    <div className="hk-toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div className={`hk-toast hk-toast--${t.kind}`} key={t.id}>
          <svg className="hk-toast__icon" viewBox="0 0 24 24" aria-hidden="true">{icons[t.kind]}</svg>
          <div>
            <p className="hk-toast__title">{t.title}</p>
            <p className="hk-toast__text">{t.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
