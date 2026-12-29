# Vaibhav Varshney | System Blueprint

[![CI](https://github.com/vaibhav0415/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/vaibhav0415/portfolio/actions/workflows/ci.yml)

**Live site: [vaibhav-varshney.pages.dev](https://vaibhav-varshney.pages.dev)**

My portfolio, drawn as an engineering blueprint. A 3D wireframe of a request flow (client, API, function, database, queue) turns and comes apart as you scroll.

## What's on the page

- About, skills, projects, experience, certifications and contact
- Project cards with code links, live demos and a preview of each deployed site
- Résumé link and copy-to-clipboard email
- Dark blueprint theme by default, with a light "drafting paper" theme that is remembered

## Projects featured

| Project | Live demo | Code |
|---|---|---|
| TaskFlow | [Open](https://taskflow-olive-chi.vercel.app) | [Repository](https://github.com/vaibhav0415/taskflow) |
| BrandSpark AI | [Open](https://brand-spark-ai-three.vercel.app) | [Repository](https://github.com/vaibhav0415/BrandSpark-AI) |
| Cravio | [Open](https://cravio-web.vercel.app) | [Repository](https://github.com/vaibhav0415/CRAVIO-food-delivery-App) |

## Tech stack

| Area | Tools |
|---|---|
| App | Vite, React 19, TypeScript |
| 3D and animation | Three.js (React Three Fiber), GSAP |
| Styling | Tailwind CSS 4 |
| Quality | ESLint, Vitest, Testing Library, GitHub Actions |
| Hosting | Cloudflare Pages |

## Run locally

Requires Node.js 24.15 or later.

```bash
git clone https://github.com/vaibhav0415/portfolio.git
cd portfolio
npm ci
npm run dev        # http://localhost:5173
```

| Command | Does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` | Lint the code |
| `npm test` | Run the tests |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build |

## Structure

```
src/data         content: profile, skills, experience, certifications, projects
src/components   UI pieces
src/scene        3D diagram; layout.ts holds its pure logic
src/hooks        theme toggle
tests            unit tests
public           static files (icon)
```

## Editing content

- `src/data/projects.ts`: add an entry and its card appears. `demoUrl` is optional; with it, the card shows a live preview.
- `src/data/profile.ts`: name, tagline, links, résumé, skills, timeline and certifications.
- A demo site that forbids being framed shows an empty preview.

## Design notes

- three.js loads separately, so text appears first.
- Without WebGL the page still works; with reduced motion the drawing stays still.
- Tests check that text colours in both themes meet WCAG AA contrast.

## Deployment

Cloudflare Pages is connected to this repository, so every push to `main` deploys. CI runs lint, tests and build on pushes and pull requests.

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Build output directory | `dist` |

The Node version is read from `.node-version`.
