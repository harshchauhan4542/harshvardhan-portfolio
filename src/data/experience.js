// Short timeline on the home page.
export const experience = [
  {
    when: '2024 – 2025',
    org: 'Past Perfect',
    role: 'Co-Founder · Kharagpur',
    text:
      'Co-founded an AI-powered marketplace for second-hand goods, used by 2,000+ people. Built FastAPI services handling 5,000+ concurrent requests at under 50 ms, a Bayesian pricing engine, and PhonePe payments.',
  },
  {
    when: '2025',
    org: 'Climitra',
    role: "Founders' Office Engineer Intern · Remote",
    text:
      'Automated geospatial data pipelines and remote-sensing ML models for a pan-India biochar supply network. Built a dashboard mapping 500+ steel plants, then cut its latency by 40% and peak memory by 60%.',
  },
  {
    when: 'Summer 2027',
    org: 'Windflow.ai',
    role: 'Incoming AI Engineer Intern',
    text: 'Joining Windflow.ai as an AI Engineer intern in the summer of 2027.',
  },
];

// Full detail for the Experience page (newest first).
export const roles = [
  {
    id: 'windflow',
    numeral: 'I',
    when: 'Summer 2027',
    org: 'Windflow.ai',
    role: 'AI Engineer Intern (incoming)',
    place: 'Internship offer secured',
    summary: 'I have secured an AI Engineer internship offer at Windflow.ai for the summer of 2027.',
    points: ['Incoming Summer 2027 AI Engineer internship offer at Windflow.ai.'],
    tags: ['AI engineering', 'Upcoming'],
  },
  {
    id: 'climitra',
    numeral: 'II',
    when: 'Sep 2025 – Nov 2025',
    org: 'Climitra',
    role: "Founders' Office Engineer Intern",
    place: 'Remote',
    summary:
      'Worked directly with the founders on the data and ML behind a pan-India biochar supply network: finding where biomass is, where it is needed, and showing it on one fast dashboard.',
    points: [
      'Automated geospatial data pipelines and remote-sensing ML models for a pan-India biochar supply network.',
      'Trained a Random Forest in Google Earth Engine on 15+ Sentinel-2 features, gaining 15% accuracy with a Kappa score above 90%.',
      'Designed a Streamlit dashboard mapping 500+ steel plants across India and 100K+ records against 6 biomass types.',
      'Cut dashboard latency by 40% and peak RAM by 60% with 1K-row chunking and session-state caching.',
    ],
    tags: ['Remote sensing', 'Google Earth Engine', 'Random Forest', 'Sentinel-2', 'Streamlit', 'Python'],
  },
  {
    id: 'past-perfect',
    numeral: 'III',
    when: 'Sep 2024 – May 2025',
    org: 'Past Perfect',
    role: 'Co-Founder',
    place: 'On-site, Kharagpur, West Bengal',
    summary:
      'Co-founded an AI-powered marketplace for discovering and pricing second-hand goods, and built most of the backend that served its 2,000+ users.',
    points: [
      'Co-founded an AI-powered marketplace serving 2,000+ users for second-hand goods discovery and pricing.',
      'Engineered FastAPI services with SQLAlchemy, handling 5,000+ concurrent requests with sub-50 ms latency.',
      'Built a probabilistic pricing engine using Bayesian inference and exponential distributions to power recommendations.',
      'Architected backend pipelines with Pillow and AWS S3 for 60%+ media compression.',
      'Integrated a PhonePe payment gateway with full cryptographic integrity checks on every transaction.',
    ],
    tags: ['FastAPI', 'SQLAlchemy', 'Bayesian inference', 'AWS S3', 'PhonePe', 'Startups'],
  },
];

// Leadership and campus roles.
export const leadership = [
  {
    org: 'Drippit',
    role: 'BD & Ops Lead',
    text: "Spearheaded Drippit's launch at Jesus and Mary College, driving user acquisition on campus.",
  },
  {
    org: "Students' Alumni Cell, IIT Kharagpur",
    role: 'Member',
    text: 'Coordinated sponsorship, event management, alumni networking and outreach.',
  },
  {
    org: 'Student Welfare Group, IIT Kharagpur',
    role: 'Mentor',
    text: 'Mentored 4 freshers through the mentorship programme, guiding them on academics and campus life.',
  },
  {
    org: 'Inter-Hall General Championship',
    role: 'Bronze, Ad Design',
    text: 'Won Bronze in the Ad Design event for a creative billboard design.',
  },
];
