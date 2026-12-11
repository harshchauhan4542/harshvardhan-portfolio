import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

const LEVELS = 6; const TICK = 0.05;
const size = (depth) => Math.round(120 + depth * 90 + Math.random() * 420);
const side = () => Array.from({ length: LEVELS }, (_, i) => size(i));

/** Synthetic-Bull: a small simulated order book. Trades eat into the best price. */
export default function OrderBook() {
  const [book, setBook] = useState(() => ({ mid: 2000, bids: side(), asks: side(), hit: null }));
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = setInterval(() => setBook((b) => {
      const buy = Math.random() > 0.5;
      const key = buy ? 'asks' : 'bids';
      const next = { ...b, bids: [...b.bids], asks: [...b.asks], hit: key };
      next[key][0] -= Math.round(150 + Math.random() * 250);
      if (next[key][0] <= 0) { // level cleared: the price moves one tick
        const other = buy ? 'bids' : 'asks';
        next[key] = [...next[key].slice(1), size(LEVELS)];
        next[other] = [size(0), ...next[other].slice(0, -1)];
        next.mid += buy ? 1 : -1;
      }
      const k = 1 + Math.floor(Math.random() * (LEVELS - 1));
      next.bids[k] = size(k); next.asks[LEVELS - k] = size(LEVELS - k);
      return next;
    }), 420);
    return () => clearInterval(id);
  }, []);
  const row = (key, i) => {
    const price = (book.mid + (key === 'asks' ? i + 1 : -i)) * TICK;
    const qty = Math.max(0, book[key][i]);
    return (
      <div key={`${key}${i}`} className={`ob__row ob__row--${key}${i === 0 && book.hit === key ? ' is-hit' : ''}`}>
        <span>{price.toFixed(2)}</span>
        <i style={{ transform: `scaleX(${Math.min(1, qty / 1050)})` }} />
        <span>{qty}</span>
      </div>
    );
  };
  return (
    <div className="fig ob" role="img" aria-label="A simulated order book: sell orders above, buy orders below, changing as trades arrive.">
      <div className="ob__side">{[...Array(LEVELS).keys()].reverse().map((i) => row('asks', i))}</div>
      <p className="ob__mid"><span>Simulated spread</span><b>{TICK.toFixed(2)}</b></p>
      <div className="ob__side">{[...Array(LEVELS).keys()].map((i) => row('bids', i))}</div>
    </div>
  );
}
