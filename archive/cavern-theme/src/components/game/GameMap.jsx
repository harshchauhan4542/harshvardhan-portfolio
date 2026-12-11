import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AREAS, MAP_REGIONS } from '../../data/game';
import { useGame } from '../../context/GameContext';
import { lockScroll, scrollToTarget } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/motion';

function roomPath(a, i) {
  const w = Math.max(150, a.name.length * 10.5 + 34);
  const h = 64 + (i % 2) * 10;
  const { x, y } = a;
  return `M${x - w / 2} ${y}C${x - w / 2} ${y - h / 2 - 6} ${x - w / 4} ${y - h / 2} ${x} ${y - h / 2}`
    + `S${x + w / 2} ${y - h / 2 + 8} ${x + w / 2} ${y}`
    + `S${x + w / 4} ${y + h / 2} ${x} ${y + h / 2}`
    + `S${x - w / 2} ${y + h / 2 - 4} ${x - w / 2} ${y}Z`;
}

/** Map of the whole site. Rooms are sections; click one to travel there. */
export default function GameMap() {
  const { mapOpen, setMapOpen, visited, currentArea, sfx } = useGame();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);
  const [fading, setFading] = useState(false);
  const panel = useRef(null);
  const lastFocus = useRef(null);

  const tunnels = useMemo(() => AREAS.slice(1).map((q, i) => {
    const p = AREAS[i];
    const odd = (i + 1) % 2;
    const cx = (p.x + q.x) / 2 + (odd ? 30 : -30);
    const cy = (p.y + q.y) / 2 + (odd ? -40 : 40);
    return `M${p.x} ${p.y}Q${cx} ${cy} ${q.x} ${q.y}`;
  }), []);

  // M toggles the map, Esc closes it.
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
      if (e.key === 'Escape' && mapOpen) { setMapOpen(false); return; }
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'm' || e.key === 'M')) setMapOpen(!mapOpen);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mapOpen, setMapOpen]);

  useEffect(() => {
    if (mapOpen) {
      lastFocus.current = document.activeElement;
      setShown(true);
      lockScroll(true);
      sfx('map');
      const id = requestAnimationFrame(() => {
        const room = panel.current?.querySelector('.room.is-here, .room');
        room?.focus({ preventScroll: true });
        // On phones the map scrolls sideways: bring the current room into view.
        const box = panel.current?.querySelector('.hk-map__scroll');
        if (room && box && box.scrollWidth > box.clientWidth) {
          const r = room.getBoundingClientRect();
          const b = box.getBoundingClientRect();
          box.scrollLeft += r.left + r.width / 2 - (b.left + b.width / 2);
        }
      });
      return () => cancelAnimationFrame(id);
    }
    lockScroll(false);
    const id = setTimeout(() => setShown(false), 350);
    return () => clearTimeout(id);
  }, [mapOpen, sfx]);

  const close = (restore = true) => {
    setMapOpen(false);
    if (restore) lastFocus.current?.focus?.({ preventScroll: true });
  };

  const travel = (area) => {
    close(false);
    const go = () => {
      if (area.page === pathname) {
        scrollToTarget(area.anchor === 'top' ? 0 : area.anchor, { immediate: true, offset: area.anchor === 'top' ? 0 : -70 });
      } else {
        navigate(area.anchor === 'top' ? area.page : `${area.page}#${area.anchor}`);
      }
      setTimeout(() => setFading(false), 160);
    };
    if (prefersReducedMotion()) { go(); return; }
    setFading(true);
    setTimeout(go, 380);
  };

  const onKeyDown = (e) => {
    const room = e.target.closest?.('.room');
    if (room && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      travel(AREAS.find((a) => a.id === room.dataset.id));
    }
    if (e.key === 'Tab') {
      const f = Array.from(panel.current.querySelectorAll('.hk-map__close, .room'));
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true });
    }
  };

  const here = AREAS.find((a) => a.id === currentArea) ?? AREAS[0];

  return (
    <>
      {shown && (
        <div
          className={`hk-map${mapOpen ? ' is-on' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="Map of this site"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
          onKeyDown={onKeyDown}
        >
          <div className="hk-map__panel" ref={panel}>
            <div className="hk-map__head">
              <h2>Map</h2>
              <button className="hk-map__close" type="button" aria-label="Close the map" onClick={() => close()}>&times;</button>
            </div>
            <div className="hk-map__scroll">
              <svg className="hk-map__svg" viewBox="0 0 1000 600">
                <g filter="url(#hk-rough)">
                  {tunnels.map((d) => (
                    <g key={d}><path className="tunnel" d={d} /><path className="tunnel-edge" d={d} /></g>
                  ))}
                </g>
                {MAP_REGIONS.map((r) => (
                  <text key={r.label} className="region" x={r.x} y={r.y}>{r.label}</text>
                ))}
                {AREAS.map((a, i) => (
                  <g
                    key={a.id}
                    data-id={a.id}
                    className={`room${visited.includes(a.id) ? ' is-known' : ''}${a.id === here.id ? ' is-here' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`Travel to ${a.name} (${a.sub})`}
                    onClick={() => travel(a)}
                  >
                    <path className="room__shape" d={roomPath(a, i)} />
                    <text className="room__name" x={a.x} y={a.y - 2}>{a.name}</text>
                    <text className="room__sub" x={a.x} y={a.y + 18}>{a.sub}</text>
                  </g>
                ))}
                <g className="hk-map__you" transform={`translate(${here.x} ${here.y - 52})`} aria-hidden="true">
                  <g className="hk-map__bob">
                    <circle r="13" className="halo" />
                    <path d="M-9 6C-9-4-4-8 0-8S9-4 9 6Z" className="shell" />
                    <circle cx="-3.5" cy="1" r="2.2" className="eye" />
                    <circle cx="3.5" cy="1" r="2.2" className="eye" />
                    <text y="-20">You are here</text>
                  </g>
                </g>
              </svg>
            </div>
            <p className="hk-map__hint">
              Tap a room to travel there. Dim rooms are still unexplored.
              <span className="hk-map__keys"> Press <kbd>M</kbd> or <kbd>Esc</kbd> to close.</span>
            </p>
          </div>
        </div>
      )}
      <div className={`hk-fade${fading ? ' is-on' : ''}`} aria-hidden="true" />
    </>
  );
}
