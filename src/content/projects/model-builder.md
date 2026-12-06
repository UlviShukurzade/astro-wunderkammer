---
# A complete example: a project with its own page (/model-builder).
# Text inside { } or [ ] that contains a comma needs quotes.
name: Model Builder
order: 1
meta: Software · 2026 · Example
caption: The "network" picture. A small neural network learns to tell two spirals apart, live in the browser.
visual:
  type: network
page:
  description: Model Builder, an example project with its own page.
  meta: Software · 2026 · Open source · MIT
  logo: /images/example/mark.svg
  lead: An example project page. Replace this line with one plain sentence about what your project does.
  caption: The same live picture as on the homepage. Pick another kind in the project's file.
  actions:
    - label: View on GitHub
      href: https://github.com/
      primary: true
    - label: See what it does ↓
      href: "#features"
  idea:
    lead: Say what problem this solves.
    more: Then say what's different about your approach, in a sentence or two.
  facts:
    - { value: "12", label: A number }
    - { value: "3", label: Another one }
    - { value: "1", label: One more }
    - { value: "0", label: And a zero }
  features:
    - title: A first feature
      text: Two or three sentences on what it does and why it matters. Every feature gets a screenshot on the right.
      image: /images/example/screen-1.svg
      alt: Placeholder screenshot of the main view
      caption: A short caption under the screenshot
    - title: A second feature
      text: Screenshots go in public/images/. Use real ones; they make the page.
      image: /images/example/screen-2.svg
      alt: Placeholder screenshot of a details view
      caption: Another caption
    - title: A third feature
      text: Add as many features as you like. Leave the list out and the section disappears.
      image: /images/example/screen-3.svg
      alt: Placeholder screenshot of a settings view
  start:
    title: Runs on your own machine.
    code: |
      git clone https://github.com/you/model-builder
      cd model-builder
      npm start
    notes:
      - { title: You need, text: "Node 22 or newer, and a few minutes." }
      - { title: Then open, text: "http://localhost:3000 in your browser." }
      - { title: Your data, text: Stays on your computer. }
---
