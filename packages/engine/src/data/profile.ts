export type MediaKind = "tv" | "movie" | "dorama" | "ona" | "ova";
export type MediaSource = "neoani" | "neowatch" | "neodrama";

export interface ProfileFavorite {
  name: string;
  image: string | null;
}

export interface ProfileEntry {
  title: string;
  score: number | null;
  done: number;
  total: number;
  kind: MediaKind;
  source: MediaSource;
}

export interface ProfileActivity {
  action: string;
  title: string;
  time: string;
  likes: number;
  replies: number;
  image: string | null;
}

export interface ProfileData {
  displayName: string;
  username: string;
  bio: string;
  avatar: string | null;
  banner: string | null;
  heatmap: number[];
  favourites: { titles: ProfileFavorite[]; characters: ProfileFavorite[]; staff: ProfileFavorite[] };
  lists: { status: string; entries: ProfileEntry[] }[];
  activity: ProfileActivity[];
}

const WEEKS = 26;
const COVER = "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/";
const CHAR = "https://s4.anilist.co/file/anilistcdn/character/large/";
const STAFF = "https://s4.anilist.co/file/anilistcdn/staff/large/";
const FRIREN = `${COVER}bx154587-qQTzQnEJJ3oB.jpg`;
const BOCCHI = `${COVER}bx130003-HTDmeL4RGeJ4.png`;
const GLT = `${COVER}bx99420-k5Tel6yRMwA8.png`;
const BLOOM = `${COVER}nx101573-Gql3Q3UX1jcu.jpg`;
const YOUR_NAME = `${COVER}bx21519-SUo3ZQuCbYhJ.png`;
const EDGERUNNERS = `${COVER}bx195539-4LdfmKIHzuxr.png`;

function buildHeatmap(): number[] {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const weekday = (end.getDay() + 6) % 7;
  const start = new Date(end);
  start.setDate(end.getDate() - weekday - (WEEKS - 1) * 7);
  const cells: number[] = [];
  for (let week = 0; week < WEEKS; week += 1) {
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + week * 7 + day);
      if (date > end) {
        cells.push(-1);
        continue;
      }
      const i = week * 7 + day;
      const recency = i / (WEEKS * 7);
      const wave = Math.sin(i / 9) + Math.cos(i / 23);
      const score = wave * (0.35 + recency * 1.5);
      cells.push(score > 1.1 ? 3 : score > 0.45 ? 2 : score > -0.2 ? 1 : 0);
    }
  }
  return cells;
}

export const profileMock: ProfileData = {
  displayName: "Emily Aoi",
  username: "emilumiq",
  bio: "Hi",
  avatar: "/default_avatar.jpg",
  banner: "/default_banner.png",
  heatmap: buildHeatmap(),
  favourites: {
    titles: [
      { name: "Frieren: Beyond Journey’s End", image: FRIREN },
      { name: "BOCCHI THE ROCK!", image: BOCCHI },
      { name: "Girls' Last Tour", image: GLT },
      { name: "Bloom Into You", image: BLOOM },
      { name: "Your Name", image: YOUR_NAME },
      { name: "Cyberpunk: Edgerunners 2", image: EDGERUNNERS },
    ],
    characters: [
      { name: "Frieren", image: `${CHAR}b176754-PCnpqIOkjhFk.png` },
      { name: "Homura Akemi", image: `${CHAR}b38005-T3NR8p2f021x.jpg` },
      { name: "Touko Nanami", image: `${CHAR}b123529-XSxpzTGWAq2a.png` },
    ],
    staff: [
      { name: "Kanehito Yamada", image: `${STAFF}n122202-lxoDudr9vaul.jpg` },
      { name: "Kabi Nagata", image: `${STAFF}n120310-x7Py6fGmvOKj.png` },
    ],
  },
  lists: [
    {
      status: "watching",
      entries: [
        { title: "BLEND-S", score: null, done: 11, total: 12, kind: "tv", source: "neoani" },
        { title: "Kill Me Baby", score: null, done: 4, total: 13, kind: "tv", source: "neoani" },
        { title: "mono", score: null, done: 8, total: 12, kind: "tv", source: "neoani" },
        { title: "Twin Peaks", score: null, done: 5, total: 18, kind: "tv", source: "neowatch" },
      ],
    },
    {
      status: "completed",
      entries: [
        { title: "Bloom Into You", score: 10, done: 13, total: 13, kind: "tv", source: "neoani" },
        { title: "Girls' Last Tour", score: 10, done: 12, total: 12, kind: "tv", source: "neoani" },
        { title: "Puella Magi Madoka Magica", score: 10, done: 12, total: 12, kind: "tv", source: "neoani" },
        { title: "BOCCHI THE ROCK!", score: 9, done: 12, total: 12, kind: "tv", source: "neoani" },
        { title: "Cyberpunk: Edgerunners 2", score: 9, done: 12, total: 12, kind: "ona", source: "neoani" },
        { title: "Magia Record", score: 8.5, done: 12, total: 12, kind: "tv", source: "neoani" },
        { title: "Your Name", score: 9, done: 1, total: 1, kind: "movie", source: "neoani" },
        { title: "Breaking Bad", score: 9.5, done: 62, total: 62, kind: "tv", source: "neodrama" },
        { title: "The First Avenger: The Other War", score: 8, done: 1, total: 1, kind: "movie", source: "neowatch" },
      ],
    },
    {
      status: "planned",
      entries: [
        { title: "Kaguya-sama: Love is War", score: null, done: 0, total: 12, kind: "tv", source: "neoani" },
        { title: "Girls und Panzer", score: null, done: 0, total: 12, kind: "tv", source: "neoani" },
        { title: "Shogun", score: null, done: 0, total: 10, kind: "tv", source: "neodrama" },
        { title: "Dune: Part Two", score: null, done: 0, total: 1, kind: "movie", source: "neowatch" },
      ],
    },
  ],
  activity: [
    { action: "Просмотрена 1 серия", title: "Frieren: Beyond Journey’s End", time: "1 ч. назад", likes: 2, replies: 1, image: FRIREN },
    { action: "Просмотрена 3 серия", title: "Cyberpunk: Edgerunners 2", time: "2 нед. назад", likes: 1, replies: 1, image: EDGERUNNERS },
    { action: "Добавлено в планы", title: "Kaguya-sama: Love is War", time: "2 нед. назад", likes: 0, replies: 0, image: null },
    { action: "Завершён просмотр", title: "Breaking Bad", time: "3 дня назад", likes: 2, replies: 1, image: null },
    { action: "Просмотрен фильм", title: "Your Name", time: "5 дней назад", likes: 1, replies: 0, image: YOUR_NAME },
    { action: "Добавлено в планы", title: "Girls und Panzer", time: "6 дней назад", likes: 0, replies: 0, image: null },
    { action: "Пересмотрено", title: "Cyberpunk: Edgerunners", time: "6 ч. назад", likes: 0, replies: 0, image: null },
    { action: "Добавлено в планы", title: "Shogun", time: "1 нед. назад", likes: 1, replies: 0, image: null },
  ],
};
