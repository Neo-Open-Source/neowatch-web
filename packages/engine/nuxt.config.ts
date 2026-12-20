import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-06-01",
  ssr: true,
  css: [fileURLToPath(new URL("./app/assets/css/app.css", import.meta.url))],
  runtimeConfig: {
    app: { buildId: process.env.BUILD_ID ?? "dev" },
    apiOrigin: process.env.API_ORIGIN ?? "https://api.neome.uk",
    public: {
      apiOrigin: process.env.PUBLIC_API_ORIGIN ?? "https://api.neome.uk",
      sites: {
        neoani: process.env.PUBLIC_NEOANI_ORIGIN ?? "https://anime.neome.uk",
        neowatch: process.env.PUBLIC_NEOWATCH_ORIGIN ?? "https://watch.neome.uk",
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      htmlAttrs: { lang: "ru" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#1d1d24" },
      ],
      link: [{ rel: "preconnect", href: "https://img.neome.uk" }],
      script: [
        {
          innerHTML:
            "try{var t=localStorage.getItem('nw-theme');var l=t==='light'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: light)').matches);if(l)document.documentElement.dataset.theme='light'}catch(e){}",
        },
      ],
    },
  },
});
