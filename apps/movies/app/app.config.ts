export default defineAppConfig({
  site: {
    id: "movies",
    apiSite: "neowatch",
    title: "NeoWatch",
    tagline: "фильмы и сериалы",
    description: "Фильмы и сериалы: что смотрят сейчас, новые релизы и подборки.",
    searchPlaceholder: "Найти фильм или сериал",
    accent: {
      base: "#5b8fd6",
      strong: "#8fb4ea",
      on: "#ffffff",
      textDark: "#a3c2f2",
      textLight: "#2f538f",
      light: { base: "#4f80c4", strong: "#2f538f", on: "#ffffff" },
    },
    home: [
      { type: "updates", title: "Обновления", href: "/catalog?sort=created_at", limit: 18 },
      { type: "popular", title: "Популярное сейчас", href: "/catalog?sort=popular", limit: 8 },
    ],
  },
});
