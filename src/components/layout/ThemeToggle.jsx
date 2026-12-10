import { useEffect, useState } from 'react';
import { ScrollTrigger } from '../../lib/motion';

const KEY = 'hv-theme';
const current = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

/**
 * Switches between the dark cavern and the light moss grotto. The choice is
 * remembered; index.html applies it before first paint so there is no flash.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') root.dataset.theme = 'light';
    else delete root.dataset.theme;
    try { localStorage.setItem(KEY, theme); } catch { /* storage blocked */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#E8EFD3' : '#06080D');
    ScrollTrigger.refresh();
  }, [theme]);

  const light = theme === 'light';
  return (
    <button
      className="hk-sound hk-theme"
      type="button"
      aria-pressed={light}
      aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}
      title={light ? 'Dark cavern' : 'Light grotto'}
      onClick={() => setTheme(light ? 'dark' : 'light')}
    >
      {light ? (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
      )}
    </button>
  );
}
