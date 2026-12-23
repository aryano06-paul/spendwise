"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { quantize, useQuantized, useToggled } from "@/lib/store";
import { Prompt } from "./Icons";
import { Terminal } from "./Terminal";

const INTERACTIVE = "a,button,input,textarea,select,label,[contenteditable],[data-no-hold]";

/** Press and hold on empty space. Returns a cleanup. */
function bindHold(root: Document) {
  let timer = 0;
  let x = 0;
  let y = 0;
  let touch = false;
  const cancel = () => {
    clearTimeout(timer);
    timer = 0;
    quantize.hold(false);
    delete document.documentElement.dataset.holding;
  };
  const down = (e: PointerEvent) => {
    cancel();
    touch = e.pointerType === "touch";
    if (e.button !== 0 || !e.isPrimary) return;
    if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
    // A press on the scrollbar is not a press on the page.
    if (e.clientX >= document.documentElement.clientWidth) return;
    x = e.clientX;
    y = e.clientY;
    timer = window.setTimeout(() => {
      timer = 0;
      if (!(getSelection()?.isCollapsed ?? true)) return;
      document.documentElement.dataset.holding = "true";
      quantize.hold(true);
    }, 350);
  };
  // Moving before the hold lands means a drag, a text selection or a scroll.
  const move = (e: PointerEvent) => {
    if (timer && Math.hypot(e.clientX - x, e.clientY - y) > 8) cancel();
  };
  const scroll = () => touch && cancel();
  const menu = (e: Event) => touch && quantize.get() && document.documentElement.dataset.holding && e.preventDefault();
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerup", cancel);
  root.addEventListener("pointercancel", cancel);
  root.addEventListener("contextmenu", menu);
  addEventListener("scroll", scroll, { passive: true });
  addEventListener("blur", cancel);
  return () => {
    cancel();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerup", cancel);
    root.removeEventListener("pointercancel", cancel);
    root.removeEventListener("contextmenu", menu);
    removeEventListener("scroll", scroll);
    removeEventListener("blur", cancel);
  };
}

function Progress() {
  const bar = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      bar.current?.style.setProperty("--p", String(p));
      if (num.current) num.current.textContent = `${Math.round(p * 100)}%`;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      ro.disconnect();
    };
  }, []);
  return (
    <div ref={bar} className="progress mono" aria-hidden="true">
      <div className="progress-track"><i /></div>
      <span ref={num}>0%</span>
    </div>
  );
}

function CursorHint() {
  const el = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let timer = 0;
    const end = () => setGone(true);
    const move = (e: PointerEvent) => {
      const n = el.current;
      if (!n) return;
      const flip = e.clientX > innerWidth - 180;
      n.style.transform = `translate(${e.clientX + (flip ? -150 : 18)}px, ${e.clientY + 20}px)`;
      const overUi = e.target instanceof Element && !!e.target.closest(INTERACTIVE);
      n.style.visibility = overUi ? "hidden" : "visible";
      timer ||= window.setTimeout(end, 5000);
    };
    addEventListener("pointermove", move, { passive: true });
    const off = quantize.subscribe(end);
    return () => {
      removeEventListener("pointermove", move);
      clearTimeout(timer);
      off();
    };
  }, []);
  return gone ? null : <span ref={el} className="hint mono" aria-hidden="true">{site.quantize.hint}</span>;
}

export function Frame({ hasResume }: { hasResume: boolean }) {
  const on = useQuantized();
  const toggled = useToggled();
  const [term, setTerm] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const termBtn = useRef<HTMLButtonElement>(null);
  const label = on ? site.quantize.on : site.quantize.off;

  useEffect(() => bindHold(document), []);
  useEffect(() => {
    const footer = document.getElementById("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => {
      setAtFooter(e.isIntersecting);
      if (e.isIntersecting) setTerm(false);
    });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const close = useCallback(() => {
    setTerm(false);
    termBtn.current?.focus();
  }, []);

  return (
    <>
      <header className="frame-top">
        <Progress />
        <nav className="frame-links mono" aria-label="Contact links">
          <a className="target" href={site.links.github} target="_blank" rel="noopener">{site.frame.github}</a>
          <a className="target" href={site.links.linkedin} target="_blank" rel="noopener">{site.frame.linkedin}</a>
          <a className="contact" href={`mailto:${site.links.email}`}>{site.frame.contact}</a>
        </nav>
      </header>
      <CursorHint />
      <div className="frame-buttons mono" data-hidden={atFooter} inert={atFooter}>
        <button
          ref={termBtn}
          type="button"
          className="box"
          aria-label="Terminal"
          aria-expanded={term}
          aria-controls="terminal"
          onClick={() => setTerm((v) => !v)}
        >
          <Prompt />
        </button>
        <button type="button" className="box" aria-pressed={toggled} aria-label={`${label}: quantized mode`} onClick={() => quantize.toggle()}>
          {label}
        </button>
      </div>
      <Terminal open={term} onClose={close} hasResume={hasResume} />
    </>
  );
}
