import PayGate from './PayGate';
import RecordMatch from './RecordMatch';
import OrderBook from './OrderBook';
import PriceTree from './PriceTree';

/** Live figure for each engineering project, keyed by project id. */
export const FIGURES = {
  paypilot: { Figure: PayGate, caption: 'Every route to a payment meets the same gate.' },
  'entity-resolution': { Figure: RecordMatch, caption: 'Made-up records. The real set had 10 million.' },
  'synthetic-bull': { Figure: OrderBook, caption: 'A slowed-down toy. The real engine matches 500K+ orders a second.' },
  'gs-quant': { Figure: PriceTree, caption: 'A small tree. The real one takes 61 steps a year.' },
};
