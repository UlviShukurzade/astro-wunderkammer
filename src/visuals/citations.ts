// "citations": lines of text on the left get linked, one by one, to source cards on the right.
import { clamp01, font, rgb, rr, type Visual } from "./shared";

export interface CitationsOptions {
  type: "citations";
  sources: string[];
  /** Which source each claim links to (claim i → sources[links[i]]). Defaults to a shuffle. */
  links?: number[];
  /** {linked} and {total} are filled in. */
  status: string;
}

const WIDTHS = [0.92, 0.74, 0.86, 0.66, 0.8];

export function citations(opts: CitationsOptions): Visual {
  let T0 = 0;
  const N = opts.sources.length;
  const map = opts.links && opts.links.length === N ? opts.links : Array.from({ length: N }, (_, i) => (i * 2 + 2) % N);
  const claims = Array.from({ length: N }, (_, i) => WIDTHS[i % WIDTHS.length]);
  const per = Math.max(8, 0.6 + N * 0.9 + 2.9);
  return {
    enter() { T0 = 0; },
    frame(c, w, h, dt, dpr, L, T) {
      T0 += dt; const ph = T0 % per, s = L.s;
      c.fillStyle = rgb(T.bg); c.fillRect(0, 0, w, h);
      const k = N > 5 ? 5 / N : 1;
      const lx = L.mobile ? L.cx - s * 0.5 : L.cx - s * 0.62, lw = s * (L.mobile ? 0.48 : 0.5);
      const rx = L.mobile ? L.cx + s * 0.12 : L.cx + s * 0.2, rw = s * (L.mobile ? 0.38 : 0.36);
      const rowH = s * 0.15 * k, y0 = L.cy - rowH * (N - 1) / 2;
      const linked = Math.min(N, Math.floor(Math.max(0, ph - 0.6) / 0.9));
      const fs = Math.max(10 * dpr, s * 0.024 * Math.max(k, 0.8));
      claims.forEach((cw, i) => {
        const y = y0 + i * rowH;
        c.fillStyle = rgb(T.ink, 0.18); rr(c, lx, y - s * 0.012, lw * cw, s * 0.024, s * 0.012); c.fill();
        c.fillStyle = rgb(T.ink, 0.1); rr(c, lx, y + s * 0.03, lw * cw * 0.6, s * 0.02, s * 0.01); c.fill();
        const on = i < linked || (i === linked && ph > 0.6);
        c.fillStyle = on ? rgb(T.acc) : rgb(T.ink, 0.35); c.font = font(T, 500, Math.max(10 * dpr, s * 0.026), "mono");
        c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(String(i + 1), lx + lw * cw + s * 0.015, y - s * 0.012);
      });
      opts.sources.forEach((label, j) => {
        const y = y0 + j * rowH - rowH * 0.3, used = map.slice(0, linked).includes(j);
        rr(c, rx, y, rw, rowH * 0.62, 4 * dpr);
        c.fillStyle = used ? rgb(T.acc, 0.08) : rgb(T.ink, 0.03); c.fill();
        c.strokeStyle = used ? rgb(T.acc, 0.8) : rgb(T.ink, 0.3); c.lineWidth = dpr; c.stroke();
        c.fillStyle = used ? rgb(T.ink) : rgb(T.ink, 0.55); c.font = font(T, 400, fs, "mono");
        c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(label.toUpperCase(), rx + s * 0.025, y + rowH * 0.31);
      });
      for (let i = 0; i <= Math.min(N - 1, linked); i++) {
        const prog = i < linked ? 1 : clamp01((ph - 0.6 - i * 0.9) / 0.9); if (prog <= 0) continue;
        const ya = y0 + i * rowH - s * 0.012, xa = lx + lw * claims[i] + s * 0.05, j = map[i];
        const yb = y0 + j * rowH - rowH * 0.3 + rowH * 0.31, xb = rx - 4 * dpr;
        c.strokeStyle = rgb(T.acc); c.lineWidth = 1.4 * dpr; c.beginPath();
        const steps = 30;
        for (let q = 0; q <= steps * prog; q++) {
          const t = q / steps, mt = 1 - t;
          const px = mt * mt * mt * xa + 3 * mt * mt * t * (xa + s * 0.12) + 3 * mt * t * t * (xb - s * 0.12) + t * t * t * xb;
          const py = mt * mt * mt * ya + 3 * mt * mt * t * ya + 3 * mt * t * t * yb + t * t * t * yb;
          if (q) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.stroke();
      }
      return opts.status.replace("{linked}", String(Math.min(N, linked))).replace("{total}", String(N));
    },
  };
}
