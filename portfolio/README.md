# Aryan Paul portfolio

One page. Next.js, TypeScript, Tailwind, three.js, GSAP and Lenis.

```bash
npm install
npm run dev
```

- All copy lives in `content/site.ts`; the design rules are in `DESIGN.md`.
- The liquid is `lib/liquid.ts` (engine) and `lib/shaders.ts` (GLSL). Visitors
  without WebGL or a GPU get a CSS shape instead; add `?liquid=live` to force the canvas.
- To show the résumé link, add `public/Aryan-Paul-Resume.pdf` and rebuild.
- On Vercel, set **Root Directory** to `portfolio`. No environment variables.
