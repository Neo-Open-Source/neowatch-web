import type { PosterItem } from "../../poster-item";
import { text } from "../../text";
import type { FeedItem } from "./types";

export function badgeFor(item: FeedItem): string | undefined {
  if (item.kind === "movie") return undefined;
  if (item.site === "neoani") {
    const episode = item.lastSeasonEpisode ?? item.lastEpisode ?? null;
    if (episode !== null && episode > 0) return `${text.watch.episode} ${episode}`;
  }
  const season = item.lastSeason ?? null;
  const lastEpisode = item.lastSeasonEpisode ?? null;
  if (season !== null && season > 0 && lastEpisode !== null && lastEpisode > 0)
    return `${text.watch.season} ${season} · ${text.watch.episode} ${lastEpisode}`;
  const first = item.addedFrom ?? item.firstEpisode ?? null;
  const last = item.addedTo ?? item.lastEpisode ?? null;
  if (last === null || last <= 0) return undefined;
  if (first !== null && first < last) return `${text.calendar.episodes} ${first}-${last}`;
  return `${text.calendar.episode} ${last}`;
}

export function toPosterItem(item: FeedItem): PosterItem {
  return {
    key: String(item.id),
    id: item.id,
    kind: item.kind,
    format: item.format,
    title: item.title,
    titleOriginal: item.originalTitle,
    titleEnglish: item.titleEn ?? null,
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
