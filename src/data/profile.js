// Personal details used across the site. Edit here, not in components.
export const profile = {
  name: 'Harshvardhan Singh Chauhan',
  shortName: 'Harshvardhan',
  // the home page's opening: who I am first, then one chapter per scroll, each with its own particle figure
  headline: ["I'm Harshvardhan.", 'I study aerospace and AI.'],
  intro:
    "I'm an Aerospace Engineering undergraduate at IIT Kharagpur with a micro-specialisation in AI. In summer 2027 I will join Windflow.ai as an AI Engineer intern.",
  chapters: [
    {
      figure: 'network',
      title: 'Hooked on AI',
      text: 'I am a machine learning and deep learning enthusiast. I have fine-tuned a 118M-parameter transformer, trained models on satellite data and built a checkout for AI agents.',
      cta: 'See my engineering projects', to: '/projects',
    },
    {
      figure: 'shop',
      title: 'Founder mindset',
      text: 'I co-founded Past Perfect, an AI-powered marketplace for second-hand goods. It reached 2,000+ users, and I built most of the backend behind it.',
      cta: 'See Past Perfect', to: '/experience#past-perfect',
    },
    {
      figure: 'portfolio',
      title: 'This is my portfolio',
      text: 'Everything I have done so far is here: AI systems, a trading simulator, live products, websites and the roles in between.',
      cta: 'See all my work', to: '/projects',
    },
  ],
  // how I work on a problem, one line at a time during the sunrise flight
  approach: [
    'I look for problems worth solving.',
    'I listen to the people who have them.',
    'I start small and build something real.',
    'I learn from what goes wrong.',
    'And I keep going until it works.',
  ],
  email: 'harshchauhan4542@gmail.com',
  phone: '+91 89305 25786',
  phoneHref: 'tel:+918930525786',
  whatsapp: 'https://api.whatsapp.com/send?phone=918930525786&text=Hi%20Harshvardhan%2C',
  whatsappNumber: '918930525786',
  linkedin: { handle: 'harsh-vardhan4542', url: 'https://www.linkedin.com/in/harsh-vardhan4542' },
  github: { handle: 'harshchauhan4542', url: 'https://github.com/harshchauhan4542' },
  resume: '/assets/Harshvardhan-Singh-Chauhan-Resume.pdf',
};
