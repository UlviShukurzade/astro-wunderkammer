// The live pictures a project can use. "image" and "video" are plain media, drawn by the page itself.
import { citations, type CitationsOptions } from "./citations";
import { diagram, type DiagramOptions } from "./diagram";
import { network, type NetworkOptions } from "./network";
import type { Visual } from "./shared";
import { summary, type SummaryOptions } from "./summary";

export type VisualData =
  | NetworkOptions
  | DiagramOptions
  | SummaryOptions
  | CitationsOptions
  | { type: "image"; src: string; alt?: string }
  | { type: "video"; src: string; poster?: string };

/** Returns the live picture for a project, or null for image and video. */
export function createVisual(v: VisualData): Visual | null {
  switch (v.type) {
    case "network": return network(v);
    case "diagram": return diagram(v);
    case "summary": return summary(v);
    case "citations": return citations(v);
    default: return null;
  }
}

export { fitCanvas, layout, LAYOUTS, readTheme } from "./shared";
export type { Visual } from "./shared";
