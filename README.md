# Ryan Yu — Portfolio

Personal portfolio site with UX, interaction and product design case studies. Three of the projects include a working version of the app, running inside a phone frame on the page.

**Live site:** https://ryanyu0410.github.io/personalWeb/

## Projects

| Page | Hash | What is on it |
| --- | --- | --- |
| Housing | `#page-housing` | Case study for HomeTimeline, a housing timeline app for international students. Includes the full app, built from the Figma prototype. |
| Train UI | `#page-train` | MTA station display study. Includes MTA Live, an arrivals, route and G line map app. |
| PullBack | `#page-pullback` | Focus app case study. Embeds the live PullBack web app. |
| Electronbot | `#page-electronbot` | Desktop robot: form studies, structure, fabrication and assembly. |
| Mend Loop | `#page-mendloop` | Co-op VR repair game: research, service design, user flow, Blender modeling, Unity code and outcome. |
| FeelWay | `#page-feelway` | Haptic shopping system for visually impaired shoppers: research, journey map, system concept, prototypes and final renders. |
| AR Poker, Mirror, NoteBlock | `#page-poker`, `#page-mirror`, `#page-noteblock` | Shorter project studies. |
| About, Resume | `#page-01`, `#page-08` | Bio and resume. |

The site is available in English and Chinese.

## Phone apps

The apps on the Housing, Train UI and PullBack pages run inside `DeviceFrame`:

- **Desktop:** a 390 × 844 iPhone screen scaled to fit the window, with a home screen, an app icon, a launch animation and a home indicator that closes the app.
- **iPhone and narrow screens:** a cover image that opens the app as a native-size sheet. The sheet can be dragged down to close and has a full-screen mode.

| App | Source | Notes |
| --- | --- | --- |
| HomeTimeline | `src/components/housing-app/` | Onboarding, move-in timeline with tasks, timeline editor, community, explore, landing map, sublets, listing detail, list-your-room form, move-in search and profile. |
| MTA Live | `src/components/mta-app/` | Arrivals, route planner, G line map, train view and station info. Arrivals come from a simulated model (8 minute headway, 2 minutes between stops) so countdowns and train positions agree. |
| PullBack | iframe of https://ryanyu0410.github.io/pullback/ | Built in a separate repo. |

## Performance

Full quality runs by default on desktops, laptops and phones. `src/lib/device.ts` samples the frame rate for the first 20 seconds; if frames stay slow, it adds `html.low-power`, which:

- lowers the ColorBends background resolution and frame rate,
- removes backdrop blurs,
- replaces text and page animations with simple fades.

## Tech

- Vite 7, React 19, TypeScript
- Tailwind CSS v4
- framer-motion, GSAP
- three.js (background shader and 3D spine)

## Structure

```
src/
  App.tsx              Pages, navigation and hash routing
  index.css            Global styles, mobile and low-power rules
  components/          Project studies, DeviceFrame, shared UI
    housing-app/       HomeTimeline app
    mta-app/           MTA Live app
    prototypeApps.tsx  App definitions used by DeviceFrame
  content/             Project study text
  i18n/                English and Chinese strings
  lib/device.ts        Phone detection and low-power probe
public/                Images, PDFs and video for each project
```

## Development

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

```bash
npm run lint
```

## Deployment

Every push to `main` runs `.github/workflows/deploy-pages.yml`, which builds the site and publishes `dist/` to GitHub Pages. `base: './'` in `vite.config.ts` lets the build work at any Pages path.
