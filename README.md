# Harshvardhan Singh Chauhan, portfolio

A multi-page React portfolio. The home page opens with a glider made
of particles that rebuilds itself into a neural network, a market stall and a portfolio
as you scroll. Projects and Experience are
3D worlds you fly through by scrolling, drawn in plain WebGL with no 3D library.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## Pages

| Route         | What's on it                                                  |
| ------------- | ------------------------------------------------------------- |
| `/`           | Intro, sunrise flight, experience as a flight path, about      |
| `/projects`   | Four engineering projects as 3D machines, products, websites   |
| `/experience` | Five 3D islands, one per chapter, each with a board; skills    |
| `/contact`    | Message form (hands off to email or WhatsApp), direct channels |

## Structure

```
public/            static files served as-is (images, resume, case studies, concept sites)
src/
  data/            all site content (edit text here, not in components)
  pages/           one file per route
  components/
    layout/        Layout, Nav, Footer, ThemeToggle, Gust (page transition)
    home/          Hero (scroll scenes), Sunrise (night-to-morning flight), FlightPath (experience as a climb)
    world/         World (the 3D scroll-through used by Projects and Experience)
    figures/       ParticleStage, DigitReader (a neural network that reads what you draw)
    work/          Products (case study cards), Websites (sample site cards)
    contact/       ContactForm, Channels
    ui/            PageHead, SectionHead, Facts, WindName (footer name)
  hooks/           useMotion (shared animations), page meta, media queries
  lib/             solid (3D renderer and starfield), world (camera, boards), islands and machines (the models),
                   digits (the digit network), particles, shapes and flight (WebGL), theme, smooth scroll, GSAP setup
  styles/          tokens (colours, type), base, layout, pages
tools/             scripts that train the digit network
archive/           earlier versions of the site, kept for reference and not deployed
```

## Editing content

- Intro, hero scenes, contact details: `src/data/profile.js`
- About and skills: `src/data/about.js`
- Roles, leadership, their boards and labels: `src/data/experience.js` (label positions in `src/lib/islands.js`)
- Products: `src/data/caseStudies.js`
- Engineering projects: `src/data/projects.js` (a new one also needs a model and label positions in `src/lib/machines.js`)
- Concept websites: `src/data/websites.js`
- Colours for the light and dark themes: `src/styles/tokens.css`

Animations switch off for visitors who ask their device for reduced motion.

## Deploy

`vercel.json` builds with Vite and rewrites page routes to `index.html` so the client-side router handles them.

Live at https://harshvardhan-chauhan.vercel.app. Pushing to `main` in this repository publishes the site.
