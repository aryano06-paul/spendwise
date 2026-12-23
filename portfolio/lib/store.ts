"use client";
import { useSyncExternalStore } from "react";

/* Quantized mode: on when toggled OR held. */
let toggled = false;
let held = false;
const subs = new Set<() => void>();
const emit = () => {
  document.documentElement.dataset.quantized = String(toggled || held);
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const quantize = {
  get: () => toggled || held,
  toggle() {
    toggled = !toggled;
    emit();
    return toggled;
  },
  hold(v: boolean) {
    if (held === v) return;
    held = v;
    emit();
  },
  subscribe,
};
export const useQuantized = () => useSyncExternalStore(subscribe, quantize.get, () => false);
export const useToggled = () => useSyncExternalStore(subscribe, () => toggled, () => false);

/* Reduced motion */
const RM = "(prefers-reduced-motion: reduce)";
export const useReducedMotion = () =>
  useSyncExternalStore(
    (f) => {
      const m = matchMedia(RM);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => matchMedia(RM).matches,
    () => false,
  );

/* Shared between the page and the liquid. Mutable on purpose: read every frame. */
export const liquid = {
  x: 0.5,
  y: 0.45,
  row: null as HTMLElement | null,
};

/* Boot signals */
const deferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
};
export const canvasReady = deferred();
export const loaderDone = deferred();
