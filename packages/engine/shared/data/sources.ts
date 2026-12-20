export interface DataSourceLink {
  label: string;
  href: string;
}

export interface DataSource {
  name: string;
  note: string;
  icon: string;
  size?: number;
  links: DataSourceLink[];
}

export const dataSources: DataSource[] = [
  {
    name: "Кинопоиск",
    note: "Unofficial API",
    icon: "kinopoisk",
    links: [{ label: "kinopoiskapiunofficial.tech", href: "https://kinopoiskapiunofficial.tech" }],
  },
  {
    name: "TMDb",
    note: "API",
    icon: "tmdb",
    links: [{ label: "themoviedb.org", href: "https://www.themoviedb.org" }],
  },
  {
    name: "YummyAnime",
    note: "API",
    icon: "yummyanime",
    size: 24,
    links: [{ label: "yummyani.me", href: "https://ru.yummyani.me" }],
  },
  {
    name: "Shikimori",
    note: "API + Unofficial API",
    icon: "shikimori",
    links: [
      { label: "shikimori.one", href: "https://shikimori.one" },
      { label: "shikimori.io", href: "https://shikimori.io" },
    ],
  },
];
