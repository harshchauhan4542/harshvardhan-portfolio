// Areas of the "kingdom": each one is a section of a page.
// x / y place the room on the map (map is 1000 x 600).
export const AREAS = [
  { id: 'gate', page: '/', anchor: 'top', name: 'The Gate', sub: 'Home', x: 115, y: 105 },
  { id: 'hall', page: '/', anchor: 'statement', name: 'Hall of First Glances', sub: 'What I care about', x: 345, y: 80 },
  { id: 'path', page: '/', anchor: 'experience', name: 'The Long Road', sub: 'Experience', x: 575, y: 140 },
  { id: 'rest', page: '/', anchor: 'about', name: "The Maker's Rest", sub: 'About me', x: 360, y: 245 },
  { id: 'trail', page: '/experience', anchor: 'roles', name: "The Pilgrim's Trail", sub: 'Work experience', x: 600, y: 250 },
  { id: 'forge', page: '/experience', anchor: 'projects', name: 'The Forge', sub: 'Projects', x: 790, y: 160 },
  { id: 'council', page: '/experience', anchor: 'leadership', name: 'The Council Chamber', sub: 'Leadership & campus', x: 650, y: 345 },
  { id: 'dream', page: '/projects', anchor: 'concepts', name: 'The Dreaming Wing', sub: 'Concept websites', x: 690, y: 445 },
  { id: 'archive', page: '/projects', anchor: 'case-studies', name: 'The Archive of Works', sub: 'Case studies', x: 450, y: 420 },
  { id: 'post', page: '/contact', anchor: 'contact', name: 'The Lantern Post', sub: 'Get in touch', x: 170, y: 515 },
];

export const MAP_REGIONS = [
  { label: 'About', x: 345, y: 20 },
  { label: 'Experience', x: 700, y: 110 },
  { label: 'Projects', x: 690, y: 545 },
  { label: 'Contact', x: 170, y: 590 },
];

export const RELIC_COUNT = 5;

export const ACHIEVEMENTS = {
  explorer: { title: 'Explorer', text: 'You discovered every area of this site.' },
  seeker: { title: 'Seeker', text: 'All five relics found. Curious minds make the best teammates.' },
  messenger: { title: 'Messenger', text: 'Your message is on its way. I usually reply within a day.' },
};

export const CRITTER_LINES = [
  'Lost in the dark? The one who lives here builds AI systems, trading engines and websites.',
  'Looking for an engineer who ships? You found one.',
  'Every corner of this cave was built by hand, just like his projects.',
  'I only carry a lantern. Harshvardhan builds the whole kingdom.',
];
