export default defineAppConfig({
  site: {
    id: "anime",
    apiSite: "neoani",
    title: "NeoAni",
    tagline: "Аниме",
    description: "Аниме: новые серии, расписание выходов и подборки.",
    searchPlaceholder: "Найти аниме",
    accent: {
      base: "#e8798f",
      strong: "#f2a0b1",
      on: "#ffffff",
      textDark: "#f4a3b3",
      textLight: "#9c3452",
      light: { base: "#d96c84", strong: "#9c3452", on: "#ffffff" },
    },
    home: [
      { type: "recent", title: "Обновления", href: "/catalog?sort=created_at", limit: 18 },
      { type: "popular", title: "Популярное сейчас", href: "/catalog?sort=popular", limit: 8 },
      { type: "collections", title: "Подборки", href: "/collections", limit: 4 },
    ],
  },
});
