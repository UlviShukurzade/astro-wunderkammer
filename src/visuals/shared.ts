// Shared pieces for the live pictures: theme colours read from CSS, layout, drawing helpers.

export type RGB = [number, number, number];

export interface Theme {
  bg: RGB;
  ink: RGB;
  acc: RGB;
  field: RGB;
  sans: string;
  mono: string;
}

/** Where the picture sits on screen and how big it is (in canvas pixels). */
export interface Layout {
  mobile: boolean;
  cx: number;
  cy: number;
  s: number;
}

interface Box {
  cx: number;
  cy: number;
  sw: number;
  sh: number;
}
export interface LayoutSpec {
  breakpoint: number;
  desktop: Box;
  mobile: Box;
}

/** "index": behind the homepage list. "hero": at the top of a project page. */
export const LAYOUTS: Record<"index" | "hero", LayoutSpec> = {
  index: { breakpoint: 760, desktop: { cx: 0.67, cy: 0.48, sw: 0.44, sh: 0.74 }, mobile: { cx: 0.5, cy: 0.32, sw: 0.9, sh: 0.48 } },
  hero: { breakpoint: 860, desktop: { cx: 0.68, cy: 0.47, sw: 0.44, sh: 0.76 }, mobile: { cx: 0.5, cy: 0.34, sw: 0.9, sh: 0.46 } },
};

export function layout(w: number, h: number, dpr: number, spec: LayoutSpec): Layout {
  const mobile = w / dpr < spec.breakpoint;
  const b = mobile ? spec.mobile : spec.desktop;
  return { mobile, cx: b.cx * w, cy: b.cy * h, s: Math.min(w * b.sw, h * b.sh) };
}

function parseColor(value: string, fallback: RGB): RGB {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return fallback;
  const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
}

/** Colours and fonts come from the CSS variables in src/styles/base.css, so the pictures follow the theme. */
export function readTheme(): Theme {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string) => cs.getPropertyValue(name);
  return {
    bg: parseColor(v("--bg"), [11, 11, 12]),
    ink: parseColor(v("--ink"), [242, 242, 238]),
    acc: parseColor(v("--acc"), [255, 77, 26]),
    field: parseColor(v("--field"), [196, 196, 190]),
    sans: v("--sans").trim() || "sans-serif",
    mono: v("--mono").trim() || "monospace",
  };
}

export const rgb = (c: RGB, a = 1) => (a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`);
export const font = (T: Theme, weight: number, px: number, kind: "sans" | "mono" = "sans") => `${weight} ${Math.round(px)}px ${kind === "sans" ? T.sans : T.mono}`;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function fitCanvas(cv: HTMLCanvasElement): [number, number, number] {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return [w, h, dpr];
}

/** A live picture. frame() draws one frame and returns the status line shown under it. */
export interface Visual {
  enter(): void;
  frame(c: CanvasRenderingContext2D, w: number, h: number, dt: number, dpr: number, L: Layout, T: Theme): string;
  /** Optional: jump to a finished state, for visitors who turned off motion. */
  settle?(): void;
}
