<script setup lang="ts">
import Icon from "../Icon.vue";

type SourceRating = { source: string; value: number; votes: number };
type ExternalIds = {
  shikimori?: number | null;
  mal?: number | null;
  anilist?: number | null;
  kp?: number | null;
  imdb?: string | null;
  tmdb?: number | null;
};

const props = defineProps<{
  ratings: SourceRating[];
  externalIds?: ExternalIds | undefined;
  kind?: string | undefined;
}>();

const SOURCES: Record<
  string,
  { label: string; icon: string; home: string; title: (ids: ExternalIds, kind: string) => string | undefined }
> = {
  kp: {
    label: "Кинопоиск",
    icon: "kinopoisk",
    home: "https://www.kinopoisk.ru",
    title: (ids) => (ids.kp ? `https://www.kinopoisk.ru/film/${ids.kp}/` : undefined),
  },
  imdb: {
    label: "IMDb",
    icon: "imdb",
    home: "https://www.imdb.com",
    title: (ids) => (ids.imdb ? `https://www.imdb.com/title/${ids.imdb}/` : undefined),
  },
  tmdb: {
    label: "TMDB",
    icon: "tmdb",
    home: "https://www.themoviedb.org",
    title: (ids, kind) =>
      ids.tmdb ? `https://www.themoviedb.org/${kind === "movie" ? "movie" : "tv"}/${ids.tmdb}` : undefined,
  },
  mal: {
    label: "MAL",
    icon: "myanimelist",
    home: "https://myanimelist.net",
    title: (ids) => (ids.mal ? `https://myanimelist.net/anime/${ids.mal}` : undefined),
  },
  shikimori: {
    label: "Shikimori",
    icon: "shikimori",
    home: "https://shikimori.one",
    title: (ids) => (ids.shikimori ? `https://shikimori.one/animes/${ids.shikimori}` : undefined),
  },
  anilist: {
    label: "AniList",
    icon: "anilist",
    home: "https://anilist.co",
    title: (ids) => (ids.anilist ? `https://anilist.co/anime/${ids.anilist}` : undefined),
  },
};

const ORDER = ["kp", "imdb", "tmdb", "mal", "shikimori", "anilist"];

const external = computed(() =>
  ORDER.flatMap((source) => {
    const meta = SOURCES[source];
    const rating = props.ratings.find((item) => item.source === source);
    if (meta === undefined || rating === undefined) return [];
    const ids = props.externalIds ?? {};
    return [
      {
        label: meta.label,
        icon: meta.icon,
        href: meta.title(ids, props.kind ?? "") ?? meta.home,
        score: rating.value.toFixed(1),
      },
    ];
  }),
);
</script>

<template>
  <div
    v-if="external.length > 0"
    class="flex flex-wrap items-center gap-x-5 gap-y-1 text-subtitle"
    aria-label="Рейтинги"
  >
    <a
      v-for="item in external"
      :key="item.label"
      class="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
      :href="item.href"
      target="_blank"
      rel="noopener noreferrer"
      :title="item.label"
    >
      <Icon :name="item.icon" :size="18" class="text-faint" />
      <span class="font-semibold text-ink">{{ item.score }}</span>
    </a>
  </div>
</template>
