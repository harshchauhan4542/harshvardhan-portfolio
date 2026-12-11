/**
 * Watches how fast a scene is drawing and asks for less detail when a device cannot keep up.
 * Call the returned function with each frame's time in ms; `lower` gets 0.75, then 0.55.
 */
export function createPace(lower) {
  const LEVELS = [0.75, 0.55]; let level = 0; let frames = -30; let slow = 0; let last = 0; // the first frames are the page still loading
  return (ms) => {
    const gap = ms - last; last = ms;
    if (level >= LEVELS.length || gap <= 0 || gap > 400) return; // the tab was away
    frames += 1; if (frames <= 0) return;
    if (gap > 36) slow += 1; // under about 28 frames a second
    if (frames < 45) return;
    if (slow > 27) { lower(LEVELS[level]); level += 1; frames = -10; } else frames = 0;
    slow = 0;
  };
}
