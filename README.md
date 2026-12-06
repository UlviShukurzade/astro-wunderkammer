# Wunderkammer

An [Astro](https://astro.build) template for labs, studios and independent builders. A Wunderkammer was a cabinet of curiosities: one person's collection, shown piece by piece. This template does that for your projects. They sit in very large type, one lit at a time, and behind them the whole screen shows a live picture of what that project does. Each project can have its own page, generated from one Markdown file.

![The homepage of the template, with the example projects](docs/screenshot.png)

- **One file per project.** Adding a project means adding a Markdown file. Pages, the index and the "next project" links follow.
- **Live pictures with no assets:** a neural network learning, a diagram with a flipping arrow, a page being summarised, claims linking to sources. You can also use your own image or video.
- **Static and private by default.** Plain HTML, CSS and a little JavaScript. Fonts are bundled, nothing loads from third parties, and there are no cookies.
- **Works on phones**, and the animations stay still for visitors who turned off motion.

## Start

```bash
npm create astro@latest -- --template UlviShukurzade/astro-wunderkammer
cd <your-folder>
npm run dev
```

Open http://localhost:4321. Needs Node 22.23 or newer. You can also press **Use this template** on GitHub to get your own copy of the repository.

## Make it yours

1. **`src/site.config.ts`**: your name, the line in the header, the clock's city and time zone, the About text, your email and links, and the footer.
2. **`astro.config.mjs`**: set `site` to your address. It's used for canonical links and the sitemap.
3. **`src/content/projects/`**: one file per project. Delete the examples and copy `_template.md`.
4. **`src/styles/base.css`**: colours and fonts. The live pictures use the same colours.
5. **`public/favicon.svg`**: your icon.

## A project file

```yaml
---
name: My Project        # shown in the index
order: 1                # position in the index
meta: Software · 2026   # small line next to the name
caption: One or two sentences under the picture.
visual:
  type: network         # the picture behind the index; see below
page:                   # optional: gives the project its own page at /my-project
  description: For search engines and link previews.
  meta: Software · 2026 · Open source
  logo: /images/my-project/logo.svg     # optional
  lead: One plain sentence about what it does.
  caption: Text under the picture at the top of the page.
  actions:
    - { label: Get it on GitHub, href: "https://github.com/you/my-project", primary: true }
    - { label: See what it does ↓, href: "#features" }
  idea: { lead: The problem., more: What's different about your approach. }
  facts:
    - { value: "29", label: Things it has }
  features:
    - title: A feature
      text: What it does, in two or three sentences.
      image: /images/my-project/screenshot.jpg
      alt: Describe the screenshot
      caption: Optional line under it
  start:
    title: Runs on your own machine.
    code: |
      git clone https://github.com/you/my-project
      ./start.sh
    notes:
      - { title: You need, text: "Node 22 or newer." }
---
```

Every part of `page` except `description`, `meta`, `lead` and `caption` is optional. Leave a part out and its section disappears. The file name becomes the address: `my-project.md` → `/my-project`.

If text inside `{ }` or `[ ]` contains a comma, put it in quotes. Otherwise YAML cuts it off at the comma.

## The pictures

| `type` | What it shows | Settings |
|---|---|---|
| `network` | A small neural network learning to separate two spirals, live | none |
| `diagram` | A flowchart whose arrow flips back and forth, with values that change with it | `nodes` (list of boxes), `flip` (which arrow, from 0), `panel` (rows of `label`, `before`, `after`), `status` (`before`, `after`) |
| `summary` | A long page scrolling by while a short summary is typed next to it | `label`, `items` (1 to 4), `status` (3 lines: reading, writing, done) |
| `citations` | Lines of text being linked to source cards | `sources` (2 to 8 labels), `links` (optional: which source each line goes to), `status` (`{linked}` and `{total}` are filled in) |
| `image` | Your picture or screenshot | `src`, `alt` |
| `video` | A silent looping video | `src`, `poster` |

The example projects show each one. The code is in `src/visuals/`, one file per picture. To add your own kind, write a file with the same shape as `network.ts` and add it to `src/visuals/index.ts` and `src/content.config.ts`.

## Where things are

| What | Where |
|---|---|
| Homepage | `src/pages/index.astro`, styles in `src/styles/index.css` |
| Project pages | `src/pages/[slug].astro`, styles in `src/styles/project.css` |
| Header | `src/components/TopBar.astro` |
| Fonts, meta tags, favicon | `src/layouts/Site.astro` |
| What a project file may contain | `src/content.config.ts` |
| Not-found page | `src/pages/404.astro` |

## Deploy

`npm run build` writes plain files to `dist/`. Any static host works.

- **Cloudflare Pages:** `npx wrangler pages deploy dist`, or connect the repository with build command `npm run build` and output folder `dist`.
- **Netlify** or **Vercel:** connect the repository; both detect Astro.

## License

MIT, see [LICENSE](LICENSE). The example placeholder images are part of the template; replace them with your own.
