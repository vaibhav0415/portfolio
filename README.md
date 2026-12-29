# Vaibhav Varshney | System Blueprint

A portfolio drawn as an engineering blueprint. A 3D wireframe of a request flow turns and comes apart as you scroll.

## Tech stack

Vite, React 19, TypeScript, Three.js (React Three Fiber), GSAP, Tailwind CSS 4, Vitest.

## Run

Requires Node.js 24.15 or later.

```bash
npm ci
npm run dev                                   # http://localhost:5173
npm run lint && npm test && npm run build     # checks and production build in dist/
```

## Structure

```
src/data        content (edit this to add projects)
src/scene       3D diagram; layout.ts holds its pure logic
src/components  UI pieces
tests           unit tests
```

## Design notes

- three.js loads separately, so text appears first.
- Without WebGL the page still works; with reduced motion the drawing stays still.
- Dark by default, with a light "drafting paper" theme.

## Deploy on Cloudflare Pages

| Setting | Value |
|---|---|
| Framework preset | React (Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |

The Node version is read from `.node-version`. Every push to `main` deploys.
