"use client";
import { useEffect, useRef } from "react";
import { canvasReady, useReducedMotion } from "@/lib/store";

/**
 * True when WebGL runs on a GPU. Without one, every frame is rasterised on the
 * CPU and the page crawls, so those visitors get the CSS shape and never
 * download three.js. Add ?liquid=live to the URL to force it on.
 */
function hasGpu() {
  if (location.search.includes("liquid=live")) return true;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // Some software renderers don't report the caveat, so check the name too.
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

export function Liquid() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    let dead = false;
    let stop: (() => void) | undefined;
    const root = document.documentElement;
    const off = () => {
      root.dataset.gl = "off";
      canvasReady.resolve();
    };
    const boot = async () => {
      try {
        if (!hasGpu()) return off();
        const { startLiquid } = await import("@/lib/liquid");
        if (dead || !canvas.current) return;
        stop = startLiquid(canvas.current, { still: reduced, onLost: off, onReady: () => {
          root.dataset.gl = "on";
          canvasReady.resolve();
        } });
      } catch {
        off();
      }
    };
    // Two frames: the page itself has painted before three.js is requested.
    requestAnimationFrame(() => requestAnimationFrame(() => !dead && void boot()));
    return () => {
      dead = true;
      stop?.();
    };
  }, [reduced]);

  return (
    <>
      <div className="ink-fallback" aria-hidden="true" />
      {/* Keyed: a disposed context can't be reused when the motion setting changes. */}
      <canvas key={String(reduced)} ref={canvas} className="liquid" aria-hidden="true" />
    </>
  );
}
