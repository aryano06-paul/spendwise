import {
  HalfFloatType, LinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat,
  Scene, ShaderMaterial, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { displayFrag, simFrag, vert } from "./shaders";
import { liquid, quantize } from "./store";

type Opts = { still: boolean; onReady: () => void; onLost: () => void };
const rgb = (hex: number) => new Vector3((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** Quality steps: [buffer long side, pixel ratio cap] */
const QUALITY = [[256, 1.5], [192, 1], [144, 0.75], [96, 0.5]] as const;

/** Throws if WebGL is unavailable. The caller owns the fallback. */
export function startLiquid(canvas: HTMLCanvasElement, { still, onReady, onLost }: Opts) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  renderer.autoClear = false;
  const gl = renderer.getContext();
  const half = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));

  const target = () =>
    new WebGLRenderTarget(4, 4, {
      type: half ? HalfFloatType : UnsignedByteType, format: RGBAFormat,
      minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false,
    });
  let a = target();
  let b = target();

  const span = new Vector2(1, 1);
  const segs = Array.from({ length: 4 }, () => new Vector4());
  const rads = Array.from({ length: 4 }, () => new Vector2());
  const material = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"]) =>
    new ShaderMaterial({ vertexShader: vert, fragmentShader, uniforms, blending: NoBlending, depthTest: false, depthWrite: false });
  const sim = material(simFrag, {
    uPrev: { value: null }, uTexel: { value: new Vector2() }, uSpan: { value: span },
    uDt: { value: 0 }, uTime: { value: 0 }, uSeg: { value: segs }, uRad: { value: rads },
  });
  const show = material(displayFrag, {
    uField: { value: null }, uRes: { value: new Vector2() }, uSpan: { value: span }, uSimSize: { value: new Vector2() },
    uTime: { value: 0 }, uQ: { value: 0 }, uDpr: { value: 1 },
    uInk: { value: rgb(0x0b0c0a) }, uEmber: { value: rgb(0xff8a3d) }, uIce: { value: rgb(0x6fc7ff) },
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), show);
  quad.frustumCulled = false;
  const scene = new Scene().add(quad);
  const camera = new OrthographicCamera();

  let w = 1;
  let h = 1;
  let long = 1;
  let quality = 0;
  let time = 3;
  let q = quantize.get() ? 1 : 0;

  const resize = () => {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    long = Math.max(w, h);
    span.set(w / long, h / long);
    const [side, cap] = QUALITY[quality];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, cap));
    renderer.setSize(w, h, false);
    const sw = Math.max(8, Math.round(side * span.x));
    const sh = Math.max(8, Math.round(side * span.y));
    a.setSize(sw, sh);
    b.setSize(sw, sh);
    sim.uniforms.uTexel.value.set(1 / sw, 1 / sh);
    show.uniforms.uSimSize.value.set(sw, sh);
    renderer.getDrawingBufferSize(show.uniforms.uRes.value);
    show.uniforms.uDpr.value = renderer.getPixelRatio();
  };

  /** Segment in CSS px (y down) with radii as a share of the long side. */
  let used = 0;
  const stamp = (x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0) => {
    if (used > 3) return;
    segs[used].set(x0 / long, (h - y0) / long, x1 / long, (h - y1) / long);
    rads[used++].set(r0, r1);
  };
  const simulate = (dt: number) => {
    for (let i = used; i < 4; i++) rads[i].set(0, 0);
    used = 0;
    sim.uniforms.uPrev.value = a.texture;
    sim.uniforms.uDt.value = dt;
    sim.uniforms.uTime.value = time;
    quad.material = sim;
    renderer.setRenderTarget(b);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    [a, b] = [b, a];
  };
  const draw = () => {
    show.uniforms.uField.value = a.texture;
    show.uniforms.uTime.value = time;
    show.uniforms.uQ.value = q;
    quad.material = show;
    renderer.render(scene, camera);
  };

  /* ---- Reduced motion: one composed frame, redrawn only when something changes ---- */
  const redrawStill = () => {
    q = quantize.get() ? 1 : 0;
    draw();
  };
  const drawStill = () => {
    let px = 0;
    let py = 0;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = w * (0.34 + 0.34 * t);
      const y = h * (0.62 - 0.26 * t + 0.09 * Math.sin(t * 6));
      if (i) stamp(px, py, x, y, 0.05 + 0.075 * t);
      simulate(1 / 20);
      px = x;
      py = y;
    }
    redrawStill();
  };

  let raf = 0;
  let last = 0;
  let lost = false;
  const pos = { x: w / 2, y: h / 2, r: 0.12 };
  const ptr = { x: 0, y: 0, px: 0, py: 0, at: -1e9, fresh: false };
  const smear = { l: 0, r: 0, y: 0, on: 0 };
  let sections: HTMLElement[] = [];
  let section = "hero";
  let worm = 0;

  const readSection = () => {
    const mid = innerHeight / 2;
    for (const s of sections) {
      const b = s.getBoundingClientRect();
      if (b.top <= mid && b.bottom > mid) section = s.dataset.section ?? "hero";
    }
  };

  let slow = 0;
  let avg = 16;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const gap = now - last;
    last = now;
    const dt = Math.min(gap / 1000, 0.1);
    if (!(dt > 0)) return;
    time += dt;

    // Step quality down only if frames stay slow for a while.
    if (gap < 400) avg += (gap - avg) * 0.05;
    slow = avg > 20 ? slow + 1 : 0;
    if (slow > 45 && quality < QUALITY.length - 1) {
      quality++;
      slow = 0;
      avg = 16;
      resize();
    }

    const idle = now - ptr.at;
    const x0 = pos.x;
    const y0 = pos.y;
    let tx: number, ty: number, r: number;
    let rate = 3;
    const row = section === "work" ? liquid.row : null;

    if (section === "hero" || section === "work") {
      if (idle < 2200) {
        [tx, ty, rate] = [ptr.x, ptr.y, 7];
        r = section === "hero" ? 0.125 : 0.07;
      } else {
        tx = w * (0.5 + 0.3 * Math.sin(time * 0.33) + 0.06 * Math.sin(time * 0.9));
        ty = h * (0.47 + 0.24 * Math.sin(time * 0.47 + 1.1));
        [r, rate] = [section === "hero" ? 0.135 : 0.07, 1.1];
      }
    } else if (section === "footer") {
      // A worm: up from the lower left, out through the top right, then round again.
      worm += dt / 7;
      if (worm >= 1) {
        worm = 0;
        pos.x = -0.12 * w;
        pos.y = 0.8 * h;
      }
      tx = w * (-0.12 + 1.26 * worm);
      ty = h * (0.8 - 0.92 * worm + 0.17 * Math.sin(worm * 13) * (1 - worm));
      [r, rate] = [0.066, 6];
    } else {
      tx = w * (0.86 + 0.02 * Math.sin(time * 0.6));
      ty = h * (0.21 + 0.025 * Math.sin(time * 0.8));
      [r, rate] = [0.062, 2.2];
    }
    if (section !== "footer") worm = 0;

    // After a wrap the previous position is off screen, so don't draw across the page.
    const jumped = Math.abs(pos.x - x0) > w * 0.5;
    const k = ease(rate, dt);
    pos.x += (tx - pos.x) * k;
    pos.y += (ty - pos.y) * k;
    pos.r += (r - pos.r) * ease(2.5, dt);
    liquid.x = pos.x / w;
    liquid.y = pos.y / h;

    if (row) {
      const box = (row.querySelector(".row-line") ?? row).getBoundingClientRect();
      const y = box.top + box.height / 2;
      if (!smear.on) [smear.l, smear.r, smear.y] = [pos.x, pos.x, y];
      smear.on = 1;
      const s = ease(6, dt);
      smear.l += (box.left - smear.l) * s;
      smear.r += (box.right - smear.r) * s;
      smear.y += (y - smear.y) * ease(12, dt);
      const thick = Math.min(0.085, (box.height * 0.62) / long);
      const cx = Math.min(smear.r, Math.max(smear.l, idle < 4000 ? ptr.x : (box.left + box.right) / 2));
      stamp(cx, smear.y, smear.l, smear.y, thick, thick * 0.45);
      stamp(cx, smear.y, smear.r, smear.y, thick, thick * 0.45);
    } else {
      smear.on = 0;
      stamp(jumped ? pos.x : x0, jumped ? pos.y : y0, pos.x, pos.y, pos.r);
    }
    if (ptr.fresh && !row) stamp(ptr.px, ptr.py, ptr.x, ptr.y, section === "hero" ? 0.055 : 0.036);
    ptr.px = ptr.x;
    ptr.py = ptr.y;
    ptr.fresh = false;

    q = Math.max(0, Math.min(1, q + (quantize.get() ? gap : -gap) / 500));
    simulate(dt);
    draw();
  };

  const play = () => {
    cancelAnimationFrame(raf);
    if (still || lost || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const onPointer = (e: PointerEvent | TouchEvent) => {
    const p = "touches" in e ? e.touches[0] : e;
    if (!p) return;
    const now = performance.now();
    if (now - ptr.at > 250) [ptr.px, ptr.py] = [p.clientX, p.clientY];
    [ptr.x, ptr.y, ptr.at, ptr.fresh] = [p.clientX, p.clientY, now, true];
  };
  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (lost || (canvas.clientWidth === w && canvas.clientHeight === h)) return;
      resize();
      if (still) drawStill();
    }, 120);
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    onLost();
  };
  const onContextRestored = () => {
    lost = false;
    resize();
    if (still) drawStill();
    else play();
    onReady();
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);
  addEventListener("resize", onResize);
  let offQ = () => {};

  // Compile now: a shader that fails must reach the fallback, not draw nothing.
  renderer.debug.onShaderError = () => {
    lost = true;
  };
  resize();
  pos.x = w / 2;
  pos.y = h * 0.45;
  if (still) {
    drawStill();
    offQ = quantize.subscribe(() => !lost && redrawStill());
  } else {
    stamp(pos.x, pos.y, pos.x, pos.y, 0.12);
    simulate(1 / 60);
    draw();
    sections = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    readSection();
    addEventListener("scroll", readSection, { passive: true });
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("touchmove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", play);
    play();
  }
  const stop = () => {
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    offQ();
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", readSection);
    removeEventListener("pointermove", onPointer);
    removeEventListener("touchmove", onPointer);
    removeEventListener("pointerdown", onPointer);
    document.removeEventListener("visibilitychange", play);
    a.dispose();
    b.dispose();
    sim.dispose();
    show.dispose();
    quad.geometry.dispose();
    renderer.dispose();
  };
  if (lost) {
    stop();
    throw new Error("Liquid shader failed to compile");
  }
  onReady();
  return stop;
}
