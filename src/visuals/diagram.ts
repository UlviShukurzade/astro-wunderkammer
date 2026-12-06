// "diagram": a flowchart whose arrow flips back and forth, with a panel of values that change with it.
import { ease, font, lerp, rgb, rr, type Visual } from "./shared";

export interface DiagramOptions {
  type: "diagram";
  nodes: string[];
  /** Which arrow flips (0 = the arrow after the first box). */
  flip: number;
  panel: { label: string; before: string; after: string }[];
  status: { before: string; after: string };
}

export function diagram(opts: DiagramOptions): Visual {
  let T0 = 0;
  const n = opts.nodes.length;
  return {
    enter() { T0 = 0; },
    frame(c, w, h, dt, dpr, L, T) {
      T0 += dt;
      const s = L.s, per = 6, ph = T0 % per;
      const f = ph < 2 ? 0 : ph < 2.7 ? ease((ph - 2) / 0.7) : ph < 5.1 ? 1 : 1 - ease((ph - 5.1) / 0.7);
      c.fillStyle = rgb(T.bg); c.fillRect(0, 0, w, h);
      const k = n > 4 ? 4 / n : 1;
      const bw = s * (L.mobile ? 0.62 : 0.44), bh = s * 0.1 * k, gap = s * 0.15 * k, total = n * bh + (n - 1) * gap;
      const x = L.mobile ? L.cx - bw / 2 : L.cx - bw * 0.78, y0 = L.cy - total / 2;
      // faint grid
      c.strokeStyle = rgb(T.ink, 0.05); c.lineWidth = dpr; const gs = s / 10;
      for (let gx = L.cx - s; gx < L.cx + s; gx += gs) { c.beginPath(); c.moveTo(gx, L.cy - s * 0.7); c.lineTo(gx, L.cy + s * 0.7); c.stroke(); }
      for (let gy = L.cy - s * 0.7; gy < L.cy + s * 0.7; gy += gs) { c.beginPath(); c.moveTo(L.cx - s, gy); c.lineTo(L.cx + s, gy); c.stroke(); }
      c.textAlign = "center"; c.textBaseline = "middle";
      opts.nodes.forEach((name, i) => {
        const y = y0 + i * (bh + gap); rr(c, x, y, bw, bh, 4 * dpr);
        c.fillStyle = rgb(T.ink, 0.035); c.fill(); c.strokeStyle = rgb(T.ink, 0.75); c.lineWidth = 1.2 * dpr; c.stroke();
        c.fillStyle = rgb(T.ink); c.font = font(T, 500, bh * 0.32); c.fillText(name, x + bw / 2, y + bh / 2 + 1);
      });
      for (let i = 0; i < n - 1; i++) {
        const ax = x + bw / 2, ya = y0 + i * (bh + gap) + bh + 8 * dpr, yb = y0 + (i + 1) * (bh + gap) - 8 * dpr, flip = i === opts.flip ? f : 0;
        const col = flip > 0 ? `rgb(${[0, 1, 2].map((q) => Math.round(lerp(T.ink[q], T.acc[q], Math.min(1, flip * 1.6))))})` : rgb(T.ink, 0.75);
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = (flip > 0.5 ? 2.2 : 1.4) * dpr;
        c.beginPath(); c.moveTo(ax, ya); c.lineTo(ax, yb); c.stroke();
        const hs = 7 * dpr;
        if (flip < 1) { c.globalAlpha = 1 - flip; c.beginPath(); c.moveTo(ax, yb + 2 * dpr); c.lineTo(ax - hs * 0.7, yb - hs); c.lineTo(ax + hs * 0.7, yb - hs); c.fill(); }
        if (flip > 0) { c.globalAlpha = flip; c.beginPath(); c.moveTo(ax, ya - 2 * dpr); c.lineTo(ax - hs * 0.7, ya + hs); c.lineTo(ax + hs * 0.7, ya + hs); c.fill(); }
        c.globalAlpha = 1;
      }
      if (!L.mobile && opts.panel.length) {
        const px = x + bw + s * 0.14, py = L.cy - s * 0.2, lh = s * 0.1; c.textAlign = "left"; c.textBaseline = "alphabetic";
        // one size for every value, small enough that the widest one stays on screen
        let vs = s * 0.05; c.font = font(T, 500, vs);
        const widest = Math.max(...opts.panel.flatMap((r) => [c.measureText(r.before).width, c.measureText(r.after).width]));
        const room = w - px - 24 * dpr; if (widest > room) vs *= room / widest;
        opts.panel.forEach((row, i) => {
          const y = py + i * lh * 1.5, after = f > 0.5, value = after ? row.after : row.before;
          c.fillStyle = rgb(T.ink, 0.5); c.font = font(T, 400, 11 * dpr, "mono"); c.fillText(row.label.toUpperCase(), px, y);
          c.fillStyle = after && row.after !== row.before ? rgb(T.acc) : rgb(T.ink); c.font = font(T, 500, vs); c.fillText(value, px, y + lh * 0.62);
        });
      }
      return f > 0.5 ? opts.status.after : opts.status.before;
    },
  };
}
