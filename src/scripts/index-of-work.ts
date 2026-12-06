// Homepage: one project lit at a time, its live picture behind the list. Cycles on its own; hover or focus switches.
import { createVisual, fitCanvas, layout, LAYOUTS, readTheme, type VisualData } from "../visuals";

type Work = { visual: VisualData; caption: string; meta: string }[];

const root = document.getElementById("work");
const dataEl = document.getElementById("work-data");
if (root && dataEl) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const work = JSON.parse(dataEl.textContent || "[]") as Work;
  const items = [...root.querySelectorAll<HTMLAnchorElement>(".item")];
  const slots = [...document.querySelectorAll<HTMLElement>(".visuals > [data-v]")];
  const engines = work.map((w) => createVisual(w.visual));
  const caption = document.getElementById("caption")!, live = document.getElementById("live")!, kind = document.getElementById("kind");
  const DUR = Number(root.dataset.duration) || 7.5;
  let theme = readTheme();
  let cur = -1, since = 0, paused = false, resumeAt = 0, last = 0, visible = true;

  function show(i: number) {
    if (i === cur) return;
    cur = i; since = 0;
    items.forEach((a, k) => a.classList.toggle("on", k === i));
    slots.forEach((el, k) => {
      el.classList.toggle("on", k === i);
      if (el instanceof HTMLVideoElement) { if (k === i && !reduce) el.play().catch(() => {}); else el.pause(); }
    });
    caption.textContent = work[i].caption;
    if (kind) kind.textContent = work[i].meta;
    live.textContent = "";
    engines[i]?.enter();
    if (reduce) engines[i]?.settle?.();
    if (reduce) requestAnimationFrame(loop);
  }
  items.forEach((a, i) => {
    a.addEventListener("pointerenter", () => { paused = true; show(i); });
    a.addEventListener("focus", () => { paused = true; show(i); });
    a.addEventListener("pointerleave", () => { resumeAt = performance.now() + 2500; paused = false; });
  });

  function loop(now: number) {
    if (cur < 0) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (!paused && now > resumeAt && !reduce) { since += dt; if (since > DUR) show((cur + 1) % work.length); }
    items.forEach((a, k) => {
      const bar = a.querySelector<HTMLElement>(".bar");
      if (bar) bar.style.width = k === cur && !paused && !reduce ? `${Math.min(1, since / DUR) * 100}%` : "0";
    });
    const engine = engines[cur], cv = slots[cur];
    if (engine && cv instanceof HTMLCanvasElement) {
      const [w, h, dpr] = fitCanvas(cv);
      live.textContent = engine.frame(cv.getContext("2d")!, w, h, reduce ? 3 : dt, dpr, layout(w, h, dpr, LAYOUTS.index), theme);
    }
    if (visible && !reduce) requestAnimationFrame(loop); else last = 0;
  }
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !reduce) requestAnimationFrame(loop); }).observe(root.closest(".stage") || root);

  const start = () => { theme = readTheme(); show(0); requestAnimationFrame(loop); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start, start);
  addEventListener("resize", () => { if (reduce) requestAnimationFrame(loop); });
}
