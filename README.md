# Meghan Gowda B Y — Portfolio

A motion-driven portfolio built with React 19, TypeScript and Vite.

- **Motion:** [Motion](https://motion.dev) for enter/exit and in-view reveals, GSAP + ScrollTrigger for scroll-scrubbed effects, [Lenis](https://lenis.darkroom.engineering) for smooth scrolling.
- **3D:** the hero object is a single raymarched WebGL fragment shader (`src/components/HeroCanvas.tsx`) — no 3D library. It pauses off-screen and renders one still frame for reduced-motion users.
- **Icons:** `lucide-react` and `simple-icons` (tree-shaken, only the icons used are bundled).
- **Accessibility:** respects `prefers-reduced-motion` (no loader, smooth scroll, cursor or movement), keyboard-navigable tabs, focus-trapped dialogs, skip link.

## Content

All copy, figures and links live in [`src/data/portfolio.ts`](src/data/portfolio.ts). Every fact there comes from the resume in `public/resume/` or the linked GitHub repositories — keep it that way when editing.

Project screenshots in `public/images/projects/` are WebP exports of the dashboards in each project's repository.

## Local development

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check and create the production site in `dist/`, then `npm run preview` to serve it.

## Deployment

- **GitHub Pages:** the included workflow builds and publishes on pushes to `main`. Enable GitHub Pages with **GitHub Actions** as the deployment source.
- **Netlify:** `netlify.toml` configures `npm run build` and `dist`.
- **Vercel:** `vercel.json` configures the Vite build and `dist` output.

For a GitHub Pages project site, the workflow sets the repository subpath automatically. To build for a custom base path elsewhere, set `VITE_BASE_PATH` (for example, `/portfolio/`).
