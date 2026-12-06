// Project page: the project's live picture across the top of the page.
import { createVisual, fitCanvas, layout, LAYOUTS, readTheme, type VisualData } from "../visuals";

const cv = document.getElementById("hero-visual");
const dataEl = document.getElementById("hero-data");
const live = document.getElementById("live");
if (cv instanceof HTMLCanvasElement && dataEl && live) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const engine = createVisual(JSON.parse(dataEl.textContent || "{}") as VisualData);
  if (engine) {
    let theme = readTheme(), last = 0, visible = true;
    const draw = (dt: number) => {
      const [w, h, dpr] = fitCanvas(cv);
      live.textContent = engine.frame(cv.getContext("2d")!, w, h, dt, dpr, layout(w, h, dpr, LAYOUTS.hero), theme);
    };
    const loop = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      draw(dt);
      if (visible && !reduce) requestAnimationFrame(loop); else last = 0;
    };
    const start = () => {
      theme = readTheme();
      engine.enter();
      if (reduce) { engine.settle?.(); draw(3); addEventListener("resize", () => draw(0)); return; }
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(cv);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start, start);
  }
}
