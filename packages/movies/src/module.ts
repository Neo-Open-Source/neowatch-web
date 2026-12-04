import type { ModuleConfig } from "@neowatch/engine/module";

export const module: ModuleConfig = {
  id: "movies",
  title: "NeoWatch",
  brand: "NeoWatch",
  tagline: "фильмы и сериалы",
  description: "Фильмы и сериалы: что смотрят сейчас, новые релизы и подборки.",
  searchPlaceholder: "Найти фильм или сериал",
  accent: {
    base: "#5b8dff",
    strong: "#7ba3ff",
    on: "#0a1020",
    textDark: "#8fb2ff",
    textLight: "#2f55b8",
    light: { base: "#3f6fd8", strong: "#2f55b8", on: "#ffffff" },
  },
  kinds: ["movie", "tv"],
  nav: [
    { href: "/", label: "Главная", icon: "home-bold" },
    { href: "/catalog", label: "Каталог", icon: "widget-bold" },
    { href: "/calendar", label: "Календарь", icon: "calendar-bold" },
    { href: "/collections", label: "Подборки", icon: "bookmark-square-bold" },
  ],
  home: [
    { type: "updates", title: "Обновления", href: "/catalog?sort=created_at", limit: 18 },
    { type: "popular", title: "Популярное сейчас", href: "/catalog?sort=popular", limit: 18 },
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
