// Small things every page may have: the local clock in the header, and copy buttons on code blocks.

const clocks = document.querySelectorAll<HTMLElement>("[data-clock]");
clocks.forEach((el) => {
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: el.dataset.tz || undefined, hour: "2-digit", minute: "2-digit" });
  const tick = () => { el.textContent = `${el.dataset.label || ""} ${fmt.format(new Date())}`.trim(); };
  tick();
  setInterval(tick, 15000);
});

document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((b) => {
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy || ""); b.textContent = "Copied"; }
    catch { b.textContent = "Select and copy"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  });
});
