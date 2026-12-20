export default defineNuxtConfig({
  extends: ["../../packages/engine"],
  compatibilityDate: "2026-06-01",
  devServer: { port: 4321 },
  nitro: { preset: "cloudflare_module" },
  devtools: { enabled: false },
});
