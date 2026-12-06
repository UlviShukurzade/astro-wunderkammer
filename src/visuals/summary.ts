// "summary": a long page scrolls by, a few lines light up, and short items are typed into a card.
import { clamp01, font, rgb, rr, type Visual } from "./shared";

export interface SummaryOptions {
  type: "summary";
  label: string;
  items: string[];
  /** Status while reading, while writing the items, and when done. */
  status: [string, string, string];
}

export function summary(opts: SummaryOptions): Visual {
  let T0 = 0;
  const lcg = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const r = lcg(11), lines = Array.from({ length: 40 }, (_, i) => ({ w: 0.55 + r() * 0.45, gap: i % 7 === 6 }));
  const n = opts.items.length, marks = new Map(opts.items.map((_, i) => [5 + 9 * i, i] as [number, number]));
  const per = n <= 3 ? 9 : 9 + (n - 3) * 1.4, writing = 1.8 + n * 1.4;
  return {
    enter() { T0 = 0; },
    frame(c, w, h, dt, dpr, L, T) {
      T0 += dt; const ph = T0 % per, s = L.s;
      c.fillStyle = rgb(T.bg); c.fillRect(0, 0, w, h);
      const colX = L.mobile ? L.cx - s / 2 : L.cx - s * 0.62, colW = L.mobile ? s : s * 0.5;
      const top = L.cy - s * (L.mobile ? 0.5 : 0.46), bottom = L.mobile ? L.cy + s * 0.02 : L.cy + s * 0.46;
      const lh = s * 0.036, scroll = (T0 * s * 0.025) % (lh * 7);
      c.save(); c.beginPath(); c.rect(colX - 4, top, colW + 8, bottom - top); c.clip();
      const linePos: Record<number, [number, number]> = {};
      lines.forEach((ln, i) => {
        const y = top + i * lh - scroll; if (y < top - lh || y > bottom + lh || ln.gap) return;
        const m = marks.get(i), lit = m != null && ph > 1 + m * 1.4;
        c.fillStyle = lit ? rgb(T.acc) : rgb(T.ink, 0.16); rr(c, colX, y, colW * ln.w, lh * 0.42, lh * 0.21); c.fill();
        if (m != null) linePos[m] = [colX + colW * ln.w, y + lh * 0.21];
      });
      c.restore();
      const fade = c.createLinearGradient(0, top, 0, bottom);
      fade.addColorStop(0, rgb(T.bg, 1)); fade.addColorStop(0.18, rgb(T.bg, 0)); fade.addColorStop(0.82, rgb(T.bg, 0)); fade.addColorStop(1, rgb(T.bg, 1));
      c.fillStyle = fade; c.fillRect(colX - 6, top, colW + 12, bottom - top);
      const cardX = L.mobile ? L.cx - s / 2 : L.cx + s * 0.02, cardY = L.mobile ? L.cy + s * 0.1 : L.cy - s * 0.2;
      const cardW = L.mobile ? s : s * 0.64, cardH = s * (L.mobile ? 0.5 : 0.4);
      rr(c, cardX, cardY, cardW, cardH, 6 * dpr); c.fillStyle = rgb(T.ink, 0.03); c.fill(); c.strokeStyle = rgb(T.ink, 0.35); c.lineWidth = dpr; c.stroke();
      c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = rgb(T.ink, 0.5); c.font = font(T, 400, 10.5 * dpr, "mono");
      c.fillText(opts.label.toUpperCase(), cardX + s * 0.04, cardY + s * 0.07);
      // shrink the text until the longest item fits inside the card
      let fs = Math.max(12 * dpr, s * 0.03); c.font = font(T, 400, fs);
      const room = cardW - s * 0.11, widest = Math.max(...opts.items.map((t) => c.measureText(t).width));
      if (widest > room) fs *= room / widest;
      opts.items.forEach((txt, i) => {
        const start = 1.4 + i * 1.4, shown = clamp01((ph - start) / 1.1), k = Math.floor(txt.length * shown); if (k <= 0) return;
        const y = cardY + s * 0.14 + i * fs * 2.2;
        c.fillStyle = rgb(T.acc); c.beginPath(); c.arc(cardX + s * 0.045, y - fs * 0.32, 3 * dpr, 0, 7); c.fill();
        c.fillStyle = rgb(T.ink); c.font = font(T, 400, fs); c.fillText(txt.slice(0, k), cardX + s * 0.075, y);
        const lp = linePos[i];
        if (lp && !L.mobile) { c.strokeStyle = rgb(T.acc, 0.45); c.lineWidth = dpr; c.beginPath(); c.moveTo(lp[0] + 6 * dpr, lp[1]); c.bezierCurveTo(lp[0] + s * 0.08, lp[1], cardX - s * 0.08, y - fs * 0.3, cardX + s * 0.03, y - fs * 0.32); c.stroke(); }
      });
      return ph < 1.4 ? opts.status[0] : ph < writing ? opts.status[1] : opts.status[2];
    },
  };
}
