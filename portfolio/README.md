# Aryan Paul portfolio

One page. Next.js, TypeScript, Tailwind, three.js, GSAP and Lenis.

Needs Node 20.9 or newer. From inside this folder:

```bash
npm install
```

```bash
npm run dev
```

Keep that window open and go to http://localhost:3000.

- All copy lives in `content/site.ts`; the design rules are in `DESIGN.md`.
- The liquid is `lib/liquid.ts` (engine) and `lib/shaders.ts` (GLSL). Visitors
  without WebGL or a GPU get a CSS shape instead; add `?liquid=live` to force the canvas.
- To show the résumé link, add `public/Aryan-Paul-Resume.pdf` and rebuild.
- On Vercel, set **Root Directory** to `portfolio`. No environment variables.
