import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One Markdown file per project in src/content/projects/. The file name becomes the page address
// (my-project.md → /my-project) when the project has a `page`. Files starting with "_" are ignored.

const visual = z.discriminatedUnion("type", [
  z.object({ type: z.literal("network") }),
  z.object({
    type: z.literal("diagram"),
    nodes: z.array(z.string()).min(2),
    flip: z.number().int().min(0).default(1),
    panel: z.array(z.object({ label: z.string(), before: z.string(), after: z.string() })).default([]),
    status: z.object({ before: z.string(), after: z.string() }),
  }),
  z.object({
    type: z.literal("summary"),
    label: z.string().default("Summary"),
    items: z.array(z.string()).min(1).max(4),
    status: z.tuple([z.string(), z.string(), z.string()]),
  }),
  z.object({
    type: z.literal("citations"),
    sources: z.array(z.string()).min(2).max(8),
    links: z.array(z.number().int()).optional(),
    status: z.string().default("{linked} of {total} claims linked to a source"),
  }),
  z.object({ type: z.literal("image"), src: z.string(), alt: z.string().default("") }),
  z.object({ type: z.literal("video"), src: z.string(), poster: z.string().optional() }),
]);

const page = z.object({
  description: z.string(),
  meta: z.string(),
  logo: z.string().optional(),
  lead: z.string(),
  caption: z.string(),
  actions: z.array(z.object({ label: z.string(), href: z.string(), primary: z.boolean().default(false) })).default([]),
  idea: z.object({ lead: z.string(), more: z.string() }).optional(),
  facts: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  features: z.array(z.object({ title: z.string(), text: z.string(), image: z.string(), alt: z.string(), caption: z.string().optional() })).default([]),
  start: z.object({
    title: z.string(),
    code: z.string(),
    notes: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  }).optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/projects" }),
  schema: z.object({
    name: z.string(),
    /** Position in the index (1 = first). */
    order: z.number(),
    /** Small line next to the name on the homepage. */
    meta: z.string(),
    /** Text under the picture on the homepage. */
    caption: z.string(),
    visual,
    /** Leave out for projects that don't have their own page yet. */
    page: page.optional(),
  }),
});

export const collections = { projects };
