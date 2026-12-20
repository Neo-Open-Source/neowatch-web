export default defineAppConfig({
  iconPack: "mingcute",
  site: {
    nav: [
      { href: "/", label: "Главная", icon: "home-bold" },
      { href: "/catalog", label: "Каталог", icon: "widget-bold" },
      { href: "/calendar", label: "Календарь", icon: "calendar-bold" },
      { href: "/collections", label: "Подборки", icon: "bookmark-square-bold" },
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
  },
});
