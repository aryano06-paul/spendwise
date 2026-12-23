"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { canvasReady, liquid, loaderDone } from "@/lib/store";

/* Fixed positions, so server and client agree. */
const BITS = Array.from({ length: 34 }, (_, i) => ({
  left: 8 + ((i * 37.7) % 84),
  top: 14 + ((i * 53.3) % 72),
  bit: (i * 7) % 3 ? 1 : 0,
}));
const WORD_MS = 210;
const EXIT_AT = 1150; // plus the 600ms shrink: under the 1.8s cap
const SHRINK_MS = 600;

export function Loader() {
  const [word, setWord] = useState(0);
  const [bits, setBits] = useState(() => BITS.map((b) => b.bit));
  const [gone, setGone] = useState(false);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      delete root.dataset.loader;
      setGone(true);
      loaderDone.resolve();
    };
    if (root.dataset.loader !== "on") return finish();
    try {
      sessionStorage.setItem("ap-loaded", "1");
    } catch {}

    const start = performance.now();
    let leaving = false;
    let shrink: Animation | undefined;
    const exit = () => {
      if (leaving) return;
      leaving = true;
      loaderDone.resolve();
      const at = `at ${liquid.x * innerWidth}px ${liquid.y * innerHeight}px`;
      shrink = el.current?.animate(
        [{ clipPath: `circle(150vmax ${at})` }, { clipPath: `circle(0px ${at})` }],
        { duration: SHRINK_MS, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" },
      );
      if (shrink) shrink.onfinish = finish;
      else finish();
    };
    const skip = () => (leaving ? finish() : exit());

    const words = setInterval(() => setWord((w) => Math.min(w + 1, site.loader.length - 1)), WORD_MS);
    const flicker = setInterval(() => setBits((b) => b.map((v) => (Math.random() < 0.3 ? 1 - v : v))), 90);
    const cap = setTimeout(exit, EXIT_AT);
    let alive = true;
    Promise.all([document.fonts.ready, canvasReady.promise]).then(() => {
      const left = WORD_MS * site.loader.length - (performance.now() - start);
      setTimeout(() => alive && exit(), Math.max(0, left));
    });
    addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    return () => {
      alive = false;
      clearInterval(words);
      clearInterval(flicker);
      clearTimeout(cap);
      if (shrink) shrink.onfinish = null;
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={el} className="loader" aria-hidden="true">
      <span className="display loader-word">{site.loader[word]}</span>
      {BITS.map((b, i) => (
        <span key={i} className="mono loader-bit" style={{ left: `${b.left}%`, top: `${b.top}%` }}>{bits[i]}</span>
      ))}
    </div>
  );
}
