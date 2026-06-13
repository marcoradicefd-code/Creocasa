import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
  // The Studio (Vite) must NOT use the site's Tailwind v4 PostCSS config — it has its
  // own styling and chokes on the "@tailwindcss/postcss" string plugin. Disable it.
  vite: (viteConfig) => ({
    ...viteConfig,
    css: { ...viteConfig.css, postcss: {} },
  }),
});
