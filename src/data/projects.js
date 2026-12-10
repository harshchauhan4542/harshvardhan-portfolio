export const projects = [
  {
    id: 'paypilot',
    numeral: 'I',
    meta: 'Agentic AI · 2026',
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
    tags: ['Agentic AI', 'Payments', 'JSON-RPC 2.0', 'Idempotency'],
  },
  {
    id: 'entity-resolution',
    numeral: 'II',
    meta: 'Amazon ML Challenge 2026 · Top 300 of 30,000+ teams',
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
    tags: ['PyTorch', 'Transformers', 'LightGBM', 'XGBoost', 'Numba'],
  },
  {
    id: 'synthetic-bull',
    numeral: 'III',
    meta: 'Inter-Hall Open Soft 2026 · Bronze',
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
    tags: ['Low latency', 'Market making', 'Optuna', 'React', 'WebSockets'],
  },
  {
    id: 'gs-quant',
    numeral: 'IV',
    meta: 'Goldman Sachs Quant Hackathon · Jun 2026 · National Semi-Finalist',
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
    tags: ['Quant finance', 'ElasticNet', 'Hull-White', 'Derivatives pricing', 'NumPy'],
  },
];
