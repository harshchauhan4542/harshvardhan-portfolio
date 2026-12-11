import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { getCorruption } from '../../lib/corruption';

// Spore colours: cool blue, warm gold, and the poisoned ember/amber tones.
const BLUE = '159,220,255';
const WARM = '255,206,140';
const TOXIC = ['255,150,60', '255,120,40', '255,190,100'];
// light theme (moss grotto): lime motes and old-gold specks
const LIME = '150,215,60';
const GOLD = '214,170,60';

// Each colour's glow is drawn once to a small canvas and then stamped with
// drawImage, which is far cheaper than building a gradient per spore per frame.
const SPRITE = 32;
function makeSprite(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

/** Glowing spores drifting up the screen. */
export default function Spores() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sprites = Object.fromEntries([BLUE, WARM, LIME, GOLD, ...TOXIC].map((c) => [c, makeSprite(c)]));
    let W = 0; let H = 0; let raf = 0; let t = 0;
    const size = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (anywhere) => ({
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10,
      r: 0.6 + Math.random() * 1.9, vy: 0.12 + Math.random() * 0.35,
      sway: 0.4 + Math.random() * 1.2, phase: Math.random() * Math.PI * 2, warm: Math.random() < 0.15,
      roll: Math.random(), toxic: TOXIC[Math.floor(Math.random() * TOXIC.length)],
    });
    size();
    const spores = Array.from({ length: W < 700 ? 24 : 50 }, () => spawn(true));
    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      const light = document.documentElement.dataset.theme === 'light';
      const cool = light ? LIME : BLUE;
      const warm = light ? GOLD : WARM;
      for (let i = 0; i < spores.length; i++) {
        let s = spores[i];
        s.y -= s.vy;
        s.x += Math.sin(t * s.sway + s.phase) * 0.25;
        if (s.y < -10) { s = spawn(false); spores[i] = s; }
        const a = 0.35 + 0.35 * Math.sin(t * 1.6 + s.phase);
        // the deeper the visitor scrolls, the more spores turn toxic
        const c = !light && s.roll < getCorruption() * 0.9 ? s.toxic : (s.warm ? warm : cool);
        const d = s.r * 10;
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[c], s.x - d / 2, s.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas className="hk-spores" ref={ref} aria-hidden="true" />;
}
