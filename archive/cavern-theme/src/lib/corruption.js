// How "poisoned" the cavern is: 0 at the top of a page, 1 at the bottom.
// Written to the --corrupt CSS variable on <html> and readable from JS
// (the spores use it to pick their colours).

let level = 0;
let started = false;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);

let written = -1;

function read() {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const start = vh * 0.45; // stay clean through the first screen
  const end = Math.max(start + vh, max * 0.82); // fully infected before the very bottom
  level = max > start ? smooth(clamp01((window.scrollY - start) / (end - start))) : 0;
  // write in small steps so the scenery repaints ~50 times over the page, not every frame
  const step = Math.round(level * 50) / 50;
  if (step !== written) {
    written = step;
    document.documentElement.style.setProperty('--corrupt', step.toFixed(2));
  }
}

export const getCorruption = () => level;

export function initCorruption() {
  if (started) return;
  started = true;
  let raf = 0;
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; read(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  read();
}
