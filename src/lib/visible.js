/**
 * Tells `change` whether `el` is on screen, now and whenever that changes.
 * Changes can arrive several at a time (a page swap followed by a jump to the top), and only the last one is current.
 */
export function watchVisible(el, change) {
  const io = new IntersectionObserver((entries) => change(entries[entries.length - 1].isIntersecting));
  io.observe(el);
  return io;
}
