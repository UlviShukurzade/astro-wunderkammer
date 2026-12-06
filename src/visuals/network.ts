// "network": a small neural network (2 → 16 → 16 → 1, tanh) learning to separate two spirals in the browser.
import { rgb, type Visual } from "./shared";

export interface NetworkOptions { type: "network" }

const H = 16, LO = -1.1, HI = 1.1, SPAN = HI - LO, R = 64, SIZE = 5 * H + H * H + 1, MAX_STEPS = 1100;
const o = { W1: 0, b1: 2 * H, W2: 3 * H, b2: 3 * H + H * H, w3: 4 * H + H * H, b3: 5 * H + H * H };
const lcg = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const DATA: [number, number, number][] = (() => {
  const r = lcg(7), pts: [number, number, number][] = [];
  for (let c = 0; c < 2; c++) for (let i = 0; i < 100; i++) {
    const f = i / 100, rad = 0.08 + 0.84 * f, th = f * 3.4 * Math.PI + c * Math.PI;
    pts.push([rad * Math.cos(th) + (r() - 0.5) * 0.04, rad * Math.sin(th) + (r() - 0.5) * 0.04, c]);
  }
  return pts;
})();

export function network(_opts: NetworkOptions): Visual {
  let P = new Float64Array(SIZE), G = new Float64Array(SIZE), M = new Float64Array(SIZE), V = new Float64Array(SIZE);
  let t = 0, steps = 0, acc = 0.5, carry = 0, hold = 0;
  const h1 = new Float64Array(H), h2 = new Float64Array(H), d1 = new Float64Array(H), d2 = new Float64Array(H), fo = new Float32Array(R * R);
  const fwd = (x: number, y: number) => {
    for (let j = 0; j < H; j++) h1[j] = Math.tanh(P[o.W1 + 2 * j] * x + P[o.W1 + 2 * j + 1] * y + P[o.b1 + j]);
    for (let k = 0; k < H; k++) { let a = P[o.b2 + k]; for (let j = 0; j < H; j++) a += P[o.W2 + k * H + j] * h1[j]; h2[k] = Math.tanh(a); }
    let z = P[o.b3]; for (let k = 0; k < H; k++) z += P[o.w3 + k] * h2[k];
    return 1 / (1 + Math.exp(-z));
  };
  function reset() {
    const r = lcg((Date.now() & 0xffff) + 1), g = () => { const u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    P = new Float64Array(SIZE); G = new Float64Array(SIZE); M = new Float64Array(SIZE); V = new Float64Array(SIZE);
    t = 0; steps = 0; carry = 0; hold = 0;
    for (let i = 0; i < 2 * H; i++) P[o.W1 + i] = g() * 2;
    for (let i = 0; i < H; i++) P[o.b1 + i] = g() * 0.5;
    for (let i = 0; i < H * H; i++) P[o.W2 + i] = g() / Math.sqrt(H);
    for (let i = 0; i < H; i++) P[o.w3 + i] = g() / Math.sqrt(H);
  }
  function step() {
    G.fill(0); let ok = 0;
    for (const [x, y, c] of DATA) {
      const p = fwd(x, y); if ((p > 0.5) === (c === 1)) ok++;
      const dz = p - c; G[o.b3] += dz;
      for (let k = 0; k < H; k++) { G[o.w3 + k] += dz * h2[k]; d2[k] = dz * P[o.w3 + k] * (1 - h2[k] * h2[k]); }
      d1.fill(0);
      for (let k = 0; k < H; k++) { G[o.b2 + k] += d2[k]; for (let j = 0; j < H; j++) { G[o.W2 + k * H + j] += d2[k] * h1[j]; d1[j] += P[o.W2 + k * H + j] * d2[k]; } }
      for (let j = 0; j < H; j++) { const gg = d1[j] * (1 - h1[j] * h1[j]); G[o.b1 + j] += gg; G[o.W1 + 2 * j] += gg * x; G[o.W1 + 2 * j + 1] += gg * y; }
    }
    t++; const c1 = 1 - Math.pow(0.9, t), c2 = 1 - Math.pow(0.999, t);
    for (let i = 0; i < SIZE; i++) { const gg = G[i] / DATA.length; M[i] = 0.9 * M[i] + 0.1 * gg; V[i] = 0.999 * V[i] + 0.001 * gg * gg; P[i] -= 0.003 * (M[i] / c1) / (Math.sqrt(V[i] / c2) + 1e-8); }
    return ok / DATA.length;
  }
  const off = document.createElement("canvas"); off.width = off.height = R;
  const ox = off.getContext("2d")!, img = ox.createImageData(R, R);
  reset();
  return {
    enter() { reset(); },
    settle() { while (steps < MAX_STEPS) { acc = step(); steps++; } hold = 1e9; },
    frame(c, w, h, dt, dpr, L, T) {
      if (hold > 0) { hold -= dt; if (hold <= 0) reset(); }
      else {
        carry += Math.min(0.25, dt) * 45; let n = Math.min(4, Math.floor(carry)); carry -= n;
        while (n-- > 0) { acc = step(); steps++; }
        if (steps >= MAX_STEPS) hold = 3;
      }
      for (let j = 0, k = 0; j < R; j++) for (let i = 0; i < R; i++, k++) fo[k] = 2 * fwd(LO + (i + 0.5) * SPAN / R, HI - (j + 0.5) * SPAN / R) - 1;
      const d = img.data;
      for (let i = 0; i < R * R; i++) {
        const v = Math.max(-1, Math.min(1, fo[i])), tt = Math.abs(v) * 0.5, col = v < 0 ? T.field : T.acc;
        for (let q = 0; q < 3; q++) d[4 * i + q] = T.bg[q] + (col[q] - T.bg[q]) * tt;
        d[4 * i + 3] = 255;
      }
      ox.putImageData(img, 0, 0);
      const side = L.s * 1.45, x0 = L.cx - side / 2, y0 = L.cy - side / 2;
      c.fillStyle = rgb(T.bg); c.fillRect(0, 0, w, h);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(off, x0, y0, side, side);
      // soft edge so the square melts into the page
      const gr = c.createRadialGradient(L.cx, L.cy, side * 0.2, L.cx, L.cy, side * 0.5);
      gr.addColorStop(0, rgb(T.bg, 0)); gr.addColorStop(1, rgb(T.bg, 1)); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const r = Math.max(2.2 * dpr, side / 210);
      for (const [x, y, k] of DATA) {
        c.beginPath(); c.arc(x0 + (x - LO) / SPAN * side, y0 + (HI - y) / SPAN * side, r, 0, 7);
        c.fillStyle = k ? rgb(T.acc) : rgb(T.ink); c.fill();
      }
      return hold > 0 ? `Learned · ${Math.round(acc * 100)}% right` : `Learning · step ${steps} · ${Math.round(acc * 100)}% right`;
    },
  };
}
