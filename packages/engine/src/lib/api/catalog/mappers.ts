import type { PosterItem } from "../../poster-item";
import { text } from "../../text";
import type { FeedItem } from "./types";

export function badgeFor(item: FeedItem): string | undefined {
  if (item.kind === "movie") return undefined;
  const episode = item.lastSeasonEpisode ?? item.lastEpisode ?? null;
  if (episode === null || episode <= 0) return undefined;
  const season = item.lastSeason ?? null;
  if (item.kind === "anime" || season === null || season <= 1) {
    return `${text.watch.episode} ${episode}`;
  }
  return `${text.watch.season} ${season}\n${text.watch.episode} ${episode}`;
}

export function toPosterItem(item: FeedItem): PosterItem {
  return {
    key: String(item.id),
    id: item.id,
    kind: item.kind,
    format: item.format,
    title: item.title,
    titleOriginal: item.originalTitle,
    titleEnglish: null,
    year: item.year,
    poster: item.poster,
    posterOriginal: item.posterOriginal,
    rating: item.rating ?? 0,
    genresRu: item.genres,
    ageRating: item.ageRating,
    description: item.description,
    badge: badgeFor(item),
    addedAt: item.addedAt,
    lastEpisode: item.lastEpisode,
    firstEpisode: item.firstEpisode,
    lastSeason: item.lastSeason,
    lastSeasonEpisode: item.lastSeasonEpisode,
    addedFrom: item.addedFrom,
    addedTo: item.addedTo,
    available: true,
  };
}
