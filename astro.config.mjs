// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://example.com", // your address, used for canonical links and the sitemap,
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
