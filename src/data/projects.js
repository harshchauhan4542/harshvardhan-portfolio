// Engineering projects. `marks` are the short labels pinned to each model's parts (pins in lib/machines.js).
export const projects = [
  {
    id: 'paypilot',
    short: 'PayPilot',
    when: 'Sep 2026',
    meta: 'Agentic AI',
    name: 'PayPilot',
    sub: 'Checkout gateway for AI agents',
    summary:
      'A checkout gateway built so AI agents can buy things safely: every route to moving money passes through one gate, and nothing can be charged twice.',
    points: [
      'Funnelled 5 entry points into one repricing-and-mandate gate, leaving no second code path to money movement.',
      'Made checkout replay-safe with SHA-256 idempotency keys over session and cart, behind a 4-step retry ladder.',
      'Closed a crash window by committing webhook dedup and spend increments in one transaction, with a rollback test.',
      'Exposed an agentic-commerce surface over JSON-RPC 2.0, price-locking AP2 cart mandates before checkout.',
    ],
    marks: [
      ['gate', '5 entry points, one gate before money moves'],
      ['steps', 'Replay-safe, with a 4-step retry ladder'],
      ['vault', 'Webhooks and spend in one transaction'],
      ['robot', 'AI agents buy over JSON-RPC, price locked'],
    ],
    tags: ['Agentic AI', 'Payments', 'JSON-RPC 2.0', 'Idempotency'],
  },
  {
    id: 'entity-resolution',
    short: 'Entity Resolution',
    when: 'Sep 2026',
    meta: 'Amazon ML Challenge 2026, top 300 of 30,000+ teams',
    name: 'Multilingual Entity Resolution',
    sub: 'Matching 10 million records across languages',
    summary:
      'An entity resolution engine that finds which of 10 million multilingual records describe the same thing, reaching a 0.97 F0.5 score.',
    points: [
      'Built a 10M-record multilingual matching system using TF-IDF blocking and seed expansion.',
      'Fine-tuned a 118M-parameter transformer cross-encoder on top of a 3-stage stacked LightGBM and XGBoost ensemble.',
      'Engineered 98 NLP features (Jaro-Winkler, Levenshtein, phonetic skeletons) to catch decoys with high precision.',
      'Cut inference from 6 hours to 57 minutes (84% faster) with Numba JIT and memory-mapped cross-worker indices.',
    ],
    marks: [
      ['hopper', '10M multilingual records, 0.97 F0.5'],
      ['stack', '3-stage LightGBM and XGBoost'],
      ['brain', '118M-parameter transformer'],
      ['panel', '98 NLP features to catch decoys'],
      ['clock', '6 hours cut to 57 minutes'],
    ],
    tags: ['PyTorch', 'Transformers', 'LightGBM', 'XGBoost', 'Numba'],
  },
  {
    id: 'synthetic-bull',
    short: 'Synthetic-Bull',
    when: 'Mar 2026 to Apr 2026',
    meta: 'Inter-Hall Open Soft 2026, bronze',
    name: 'Synthetic-Bull',
    sub: 'High-frequency trading market simulator',
    summary:
      'A complete simulated stock exchange with trading bots, built for speed: it matches more than half a million orders every second.',
    points: [
      'Built a low-latency exchange handling 500K+ orders a second, with a matching engine and a GBM market data generator.',
      'Tuned strategies through an ML pipeline with Optuna over 500+ write-ahead-log replays, raising alpha by 18%.',
      'Refined Avellaneda-Stoikov market-making bots, cutting risk by 25% while keeping tight bid-ask spreads.',
      'Built a React dashboard ingesting 10K+ WebSocket events a second for a live order book and OHLCV charts.',
    ],
    marks: [
      ['bull', 'Bronze, Inter-Hall Open Soft'],
      ['book', '500K+ orders matched a second'],
      ['candles', 'Alpha up 18% over 500+ replays'],
      ['bots', 'Market-making bots, 25% less risk'],
      ['screen', '10K+ live events a second'],
    ],
    tags: ['Low latency', 'Market making', 'Optuna', 'React', 'WebSockets'],
  },
  {
    id: 'gs-quant',
    short: 'Quant Framework',
    when: '2026',
    meta: 'Goldman Sachs Quant Hackathon 2026, national semi-finalist',
    name: 'ML-Driven Quant Framework',
    sub: 'Factor allocation, ETF hedging and swaption pricing',
    summary:
      'A complete quantitative framework that combines cross-sectional factor allocation, machine-learning ETF hedging and a vectorized Hull-White trinomial tree for pricing interest-rate derivatives.',
    points: [
      'Modelled NAV proxies with 5-fold ElasticNetCV and BFGS hedges on 5 ETFs across 22 proxy assets, balancing PnL against costs.',
      'Calibrated Hull-White to 1e-8 precision, pricing Bermudan swaptions on 61-step-a-year vectorized trinomial trees.',
      'Derived 1bp Delta and Vega risk across 8 nodes and 16 vols.',
      'Sped up swaption repricing with Jacobian-based least squares.',
    ],
    marks: [
      ['tree', 'Swaptions priced on 61-step-a-year trees'],
      ['target', 'Hull-White calibrated to 1e-8'],
      ['surface', 'Delta and Vega risk: 8 nodes, 16 vols'],
      ['scales', '5 ETFs hedge 22 proxy assets'],
    ],
    tags: ['Quant finance', 'ElasticNet', 'Hull-White', 'Derivatives pricing', 'NumPy'],
  },
];
