import { about } from './about';

// Every role, newest first. `marks` are the short labels pinned to the island's objects (pins in lib/islands.js).
export const roles = [
  {
    id: 'windflow',
    when: 'Summer 2027',
    org: 'Windflow.ai',
    role: 'Incoming AI Engineer Intern',
    place: 'Internship offer secured',
    summary: 'I have secured an AI Engineer internship offer at Windflow.ai for the summer of 2027.',
    points: [],
    marks: [
      ['tower', 'AI Engineer internship'],
      ['sock', 'Offer secured for summer 2027'],
    ],
    tags: [],
  },
  {
    id: 'climitra',
    when: 'Sep 2025 to Nov 2025',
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
    marks: [
      ['satellite', 'Random Forest on 15+ satellite features: 15% more accurate'],
      ['plant', '500+ steel plants mapped'],
      ['crops', '100K+ records, 6 biomass types'],
      ['screen', 'Dashboard: 40% faster, 60% less peak RAM'],
    ],
    tags: ['Remote sensing', 'Google Earth Engine', 'Random Forest', 'Sentinel-2', 'Streamlit', 'Python'],
  },
  {
    id: 'past-perfect',
    when: 'Sep 2024 to May 2025',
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
    marks: [
      ['shop', '2,000+ users'],
      ['tag', 'Bayesian pricing engine'],
      ['server', '5,000+ concurrent requests, under 50 ms'],
      ['terminal', 'PhonePe payments, checked every time'],
      ['photos', '60%+ media compression'],
    ],
    tags: ['FastAPI', 'SQLAlchemy', 'Bayesian inference', 'AWS S3', 'PhonePe'],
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
    role: 'Bronze, ad design',
    text: 'Won Bronze in the Ad Design event for a creative billboard design.',
  },
];

// The Experience page's five islands, oldest to newest.
const role = (id) => roles.find((r) => r.id === id);
export const journey = [
  {
    id: 'iit-kharagpur',
    short: 'IIT Kharagpur',
    when: 'Aug 2023 to Apr 2028',
    org: 'IIT Kharagpur',
    role: 'Dual degree (B.Tech + M.Tech), Aerospace Engineering',
    summary: 'Where it all starts: aerospace in class, and AI systems, trading simulators and backend services outside it.',
    place: 'Indian Institute of Technology, Kharagpur',
    points: [
      ...about.facts.map(([name, text]) => `${name}: ${text}`),
      'Coursework: Machine Learning Specialization (Coursera), Probability and Statistics, Programming and Data Structures, Linear Algebra and Complex Analysis, Transform and Advanced Calculus, Numerical Solutions of PDEs.',
    ],
    marks: [
      ['tower', 'Aerospace Engineering, CGPA 8.36'],
      ['trophy', 'Top 300 of 30,000+ teams, Amazon ML Challenge'],
      ['cap', 'JEE Advanced AIR 4542'],
      ['runway', '600+ coding problems solved'],
    ],
    tags: [],
  },
  { ...role('past-perfect'), short: 'Past Perfect' },
  { ...role('climitra'), short: 'Climitra' },
  {
    id: 'leadership',
    short: 'Leadership',
    org: 'Leadership and campus',
    role: 'Launches, mentoring, events and design',
    summary: 'Four roles outside engineering: launching a brand on campus, mentoring freshers, running alumni events and winning Bronze for a billboard.',
    points: leadership.map((l) => `${l.org}, ${l.role}: ${l.text}`),
    marks: [
      ['billboard', 'Bronze in Ad Design, Inter-Hall championship'],
      ['stage', "Students' Alumni Cell: sponsorship and events"],
      ['circle', 'Mentored 4 freshers'],
      ['booth', "Led Drippit's campus launch"],
    ],
    tags: [],
  },
  { ...role('windflow'), short: 'Windflow.ai' },
];
