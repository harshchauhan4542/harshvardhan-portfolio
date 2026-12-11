import { useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '../../lib/motion';
import { applyTheme, currentTheme } from '../../lib/theme';

/** Light/dark switch. The new theme opens outward from the button. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  const next = theme === 'dark' ? 'light' : 'dark';

  const change = (e) => {
    const swap = () => flushSync(() => { applyTheme(next); setTheme(next); });
    if (!document.startViewTransition || prefersReducedMotion()) { swap(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(swap).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  };

  return (
    <button className="theme" type="button" onClick={change} aria-label={`Switch to ${next} theme`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {theme === 'dark'
          ? <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>
          : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />}
      </svg>
    </button>
  );
}
