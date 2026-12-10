# Harshvardhan Singh Chauhan · Portfolio

A multi-page React portfolio with an original, game-inspired underground theme:
a glowing cavern drawn in code, a map of the site, hidden relics and achievements.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## Pages

| Route       | What's on it                                                        |
| ----------- | ------------------------------------------------------------------- |
| `/`         | About me: intro, character card, experience, background, next steps |
| `/projects` | Detailed project write-ups                                          |
| `/websites` | Client websites, concept sites and the freelance FAQ                |
| `/contact`  | Contact channels and a message form (hands off to email/WhatsApp)  |

## Structure

```
public/                 static files served as-is (images, resume, concept demos)
src/
  main.jsx              entry: router, global styles
  App.jsx               routes
  data/                 all site content (edit text here, not in components)
  pages/                one file per route
  components/
    layout/             Layout, Nav, Footer, Loader, AreaTracker
    ui/                 reusable pieces: PageHero, SectionHead, Marquee, BigLine, Badge
    sections/<page>/    sections used by each page
    game/               cavern scenery and the game layer (map, HUD, relics, beetle)
  context/              GameContext: visited areas, relics, achievements, sound
  hooks/                small hooks (page meta, reveal animations, hero intro, media queries)
  lib/                  framework-free helpers: GSAP setup, smooth scroll, audio, storage, scene drawing
  styles/               tokens, base, and CSS split by layout / sections / game
```

## Editing content

- Personal details, intro, stats: `src/data/profile.js`
- Experience: `src/data/experience.js`
- About groups: `src/data/about.js`
- Projects: `src/data/projects.js`
- Client sites, concepts, FAQ: `src/data/websites.js`
- Map areas and beetle lines: `src/data/game.js`

## Deploy

`vercel.json` builds with Vite and rewrites every page route to `index.html`
so the client-side router handles it. `/assets/` and `/concepts/` are served as files.

The old single-page static site is kept in `archive/` for reference and is not deployed.
