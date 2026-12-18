import type { ModuleConfig } from "@neowatch/engine/module";

export const module: ModuleConfig = {
  id: "anime",
  title: "NeoAni",
  brand: "NeoAni",
  tagline: "Аниме",
  description: "Аниме: новые серии, расписание выходов и подборки.",
  searchPlaceholder: "Найти аниме",
  accent: {
    base: "#f2603c",
    strong: "#ff7d5c",
    on: "#ffffff",
    textDark: "#ff9b80",
    textLight: "#b23a17",
    light: { base: "#ef704c", strong: "#a9442c", on: "#38231d" },
  },
  kinds: ["anime", "dorama"],
  nav: [
    { href: "/", label: "Главная", icon: "home-bold" },
    { href: "/catalog", label: "Каталог", icon: "widget-bold" },
    { href: "/calendar", label: "Календарь", icon: "calendar-bold" },
    { href: "/collections", label: "Подборки", icon: "bookmark-square-bold" },
  ],
  home: [
    { type: "recent", title: "Обновления", href: "/catalog?sort=created_at", limit: 18 },
    { type: "popular", title: "Популярное сейчас", href: "/catalog?sort=popular", limit: 8 },
    { type: "collections", title: "Подборки", href: "/collections", limit: 4 },
  ],
  features: {
    account: false,
    settings: false,
    favorites: false,
    entries: false,
    watch: true,
    watchProgress: false,
    about: false,
    blog: false,
    privacy: false,
  },
};
