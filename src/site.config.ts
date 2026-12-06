// Everything about the site that isn't a project: name, header line, clock, About, Contact, footer.
// Projects live in src/content/projects/, one Markdown file each.

export const site = {
  name: "Your Lab",
  /** Shown top left, in spaced capitals. */
  wordmark: "YOUR LAB",
  description: "An independent lab making tools and research.",
  /** The line in the middle of the homepage header: the bold part, then the rest. */
  statement: { bold: "An independent lab in Your City", rest: "making tools and research. Change this line in src/site.config.ts." },
  /** The small clock in the header. timeZone is an IANA name such as "Europe/Berlin" or "America/New_York". */
  clock: { label: "Berlin", timeZone: "Europe/Berlin" },
  about: {
    lead: "Your Lab is run by Your Name.",
    more: "Say who you are and what you did before, in a sentence or two. This text is in src/site.config.ts.",
  },
  contact: {
    email: "hello@example.com",
    links: [
      { label: "GitHub", href: "https://github.com/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/" },
    ],
  },
  footer: { left: `© ${new Date().getFullYear()} Your Lab · Your City`, right: "This site sets no cookies" },
  /** Seconds each project stays lit on the homepage before the next one. */
  indexDuration: 7.5,
};
