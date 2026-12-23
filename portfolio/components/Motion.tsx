"use client";
import { useEffect } from "react";
import { loaderDone, useReducedMotion } from "@/lib/store";

/** Scramble a label's own text node, leaving React's DOM structure alone. */
function scramble(el: Element) {
  const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
  const text = node?.nodeValue;
  if (!node || !text) return;
  const glyphs = "01#/%+<>";
  const t0 = performance.now();
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / 420);
    const done = Math.floor(p * text.length);
    node.nodeValue =
      p === 1
        ? text
        : text.slice(0, done) +
          text.slice(done).replace(/[^\s]/g, () => glyphs[(Math.random() * glyphs.length) | 0]);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Older browsers without scroll-driven animations still clear the frame. */
function fadeFallback() {
  if (CSS.supports("animation-timeline", "view()")) return () => {};
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.target.classList.toggle("under-frame", e.boundingClientRect.top < 88 && e.boundingClientRect.top > -400)),
    { rootMargin: "-88px 0px 0px 0px", threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] },
  );
  document.querySelectorAll(".fade, .fade-big, .fade-line").forEach((n) => io.observe(n));
  return () => io.disconnect();
}

export function Motion() {
  const reduced = useReducedMotion();
  useEffect(() => {
    let dead = false;
    const cleanups: (() => void)[] = [];

    (async () => {
      const hadLoader = document.documentElement.dataset.loader === "on";
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
        import("lenis"),
      ]);
      await document.fonts.ready;
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);

      if (!reduced) {
        const lenis = new Lenis({ anchors: true });
        const raf = (t: number) => lenis.raf(t * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        cleanups.push(() => {
          gsap.ticker.remove(raf);
          lenis.destroy();
        });
      }

      const rise = (targets: gsap.TweenTarget, vars: gsap.TweenVars = {}) =>
        gsap.from(targets, { yPercent: 115, duration: 0.9, ease: "power4.out", stagger: 0.08, ...vars });

      const ctx = gsap.context(() => {
        document.querySelectorAll<HTMLElement>("[data-lines]").forEach((el) => {
          const animate = !reduced && el.dataset.lines === "rise";
          let played = false;
          SplitText.create(el, {
            type: "lines",
            linesClass: "fade-line",
            aria: "none",
            autoSplit: true,
            ...(animate && { mask: "lines" as const }),
            onSplit(self) {
              if (!animate || played) return;
              return rise(self.lines, {
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
                onComplete: () => void (played = true),
              });
            },
          });
        });
        if (reduced) return;

        // Masks clip the script overhang, so they only exist while lines move.
        const headline = (root: string, st?: ScrollTrigger.Vars) => {
          const masks = gsap.utils.toArray<HTMLElement>(`${root} .mask`);
          masks.forEach((m) => m.classList.add("masking"));
          return rise(`${root} .rise`, {
            scrollTrigger: st,
            onComplete: () => masks.forEach((m) => m.classList.remove("masking")),
          });
        };
        if (hadLoader) {
          const intro = headline(".hero").pause(0);
          loaderDone.promise.then(() => {
            if (!dead) intro.delay(0.25).restart(true);
          });
        }
        headline(".footer", { trigger: ".footer h2", start: "top 90%", once: true });

        gsap.utils.toArray<HTMLElement>("[data-scramble]").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 95%",
            once: true,
            onEnter: () => loaderDone.promise.then(() => !dead && scramble(el)),
          });
        });
      });
      cleanups.push(() => ctx.revert(), fadeFallback());

      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(document.body);
      cleanups.push(() => ro.disconnect());
    })();

    return () => {
      dead = true;
      cleanups.forEach((f) => f());
    };
  }, [reduced]);
  return null;
}
