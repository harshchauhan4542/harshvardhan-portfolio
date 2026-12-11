const KEY = 'theme';

export const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** Applies and remembers a theme. index.html applies the saved one before first paint. */
export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('themechange'));
}
