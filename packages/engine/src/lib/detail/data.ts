import type { DetailData } from "../../data/types";
import type { FeedItem, MediaDetail, SimilarItem } from "../api/catalog";
import { episodeNumbers, playersForSeason } from "../episodes";
import type { PosterItem } from "../poster-item";
import { formatLabel, text } from "../text";

const STATUS_LABELS: Record<string, string> = {
  ongoing: text.detail.ongoing,
  released: text.detail.released,
  anons: text.detail.anons,
};

export interface DetailSource {
  id: string;
  media: MediaDetail;
  seasonParam: number;
  similar: SimilarItem[];
  franchise: FeedItem[];
  now: number;
}

type Player = MediaDetail["players"][number];
type Character = MediaDetail["characters"][number];
type FranchiseEntry = NonNullable<MediaDetail["franchise"]>["entries"][number];

const seasonEpisodePairs = (players: readonly Player[]): Set<string> =>
  new Set(
    players.flatMap((player) =>
      player.season !== null && player.episode !== null && player.episode > 0
        ? [`${player.season}:${player.episode}`]
        : [],
    ),
  );

function episodeCount(media: MediaDetail, players: readonly Player[], episodes: number[]): number {
  const pairs = seasonEpisodePairs(players);
  if (media.kind !== "anime" && pairs.size > 0) return pairs.size;
  return episodes.length > 0 ? (episodes[episodes.length - 1] ?? 0) : 0;
}

function originalTitleOf(media: MediaDetail): string {
  return (
    media.originalTitle ??
    media.aliases.find((alias) => /[^\u0000-\u007f]/.test(alias) && !/[а-яё]/i.test(alias)) ??
    ""
  );
}

function posterCard(
  entry: FranchiseEntry,
  match: FeedItem | undefined,
  currentYear: number,
): PosterItem | null {
  const year = match?.year ?? entry.year;
  if (year !== null && year > currentYear) return null;
  const poster = match?.poster ?? entry.poster;
  if (poster === null) return null;
  return {
    key: match ? String(match.id) : String(entry.externalIds.yani ?? 0),
    id: match?.id ?? 0,
    kind: match?.kind ?? "anime",
    format: match?.format ?? null,
    title: entry.title,
    titleEnglish: null,
    titleOriginal: null,
    year,
    poster,
    posterOriginal: match?.posterOriginal ?? entry.posterOriginal ?? undefined,
    rating: match?.rating ?? 0,
    genresRu: [],
    ageRating: null,
    description: null,
    badge: entry.relation ?? undefined,
    rank: entry.position,
    plainRank: true,
    href: match ? undefined : `/catalog?q=${encodeURIComponent(entry.title)}`,
    available: true,
  };
}

function franchiseCards(source: DetailSource, currentYear: number): PosterItem[] {
  const entries = source.media.franchise?.entries.slice(0, 12) ?? [];
  const byYani = new Map(source.franchise.map((item) => [item.externalIds.yani, item]));
  const byTitle = new Map(source.franchise.map((item) => [item.title.toLowerCase(), item]));

  return entries.flatMap((entry) => {
    const match =
      (entry.externalIds.yani === null ? undefined : byYani.get(entry.externalIds.yani)) ??
      byTitle.get(entry.title.toLowerCase());
    const card = posterCard(entry, match, currentYear);
    return card === null ? [] : [card];
  });
}

function similarCards(items: SimilarItem[]): PosterItem[] {
  return items.map((item) => ({
    key: String(item.id),
    id: item.id,
    kind: item.kind,
    format: item.format,
    title: item.title,
    titleEnglish: null,
    titleOriginal: null,
    year: item.year,
    poster: item.poster,
    posterOriginal: item.posterOriginal,
    rating: item.rating ?? 0,
    genresRu: item.genres,
    ageRating: null,
    description: null,
    available: true,
  }));
}

function characterCards(
  characters: readonly Character[],
  role: "main" | "support",
): DetailData["mainChars"] {
  const label = role === "main" ? text.detail.roleMain : text.detail.roleSupport;
  return characters
    .filter((character) => character.role === role)
    .map((character) => ({
      name: character.russian ?? character.name,
      role: label,
      va: character.seiyuu ?? "",
      image: character.image,
      imageOriginal: character.imageOriginal ?? undefined,
      vaImage: character.vaImage ?? undefined,
      vaImageOriginal: character.vaImageOriginal ?? undefined,
    }));
}

export function buildDetailData(source: DetailSource): DetailData {
  const { media, id, seasonParam } = source;
  const currentYear = new Date(source.now).getFullYear();
  const players = media.players;
  const seasons = [...new Set(players.flatMap((player) => (player.season === null ? [] : [player.season])))];
  const season = Number.isFinite(seasonParam)
    ? seasonParam
    : seasons.length > 0
      ? Math.min(...seasons)
      : null;
  const episodes = episodeNumbers(playersForSeason(players, season));
  const totalEpisodes = episodeCount(media, players, episodes);
  const episodeMinutes =
    media.runtime && totalEpisodes > 0 ? Math.round(media.runtime / totalEpisodes / 60) : null;
  const originalTitle = originalTitleOf(media);
  const type = formatLabel(media.format, text.kinds[media.kind as keyof typeof text.kinds]);

  return {
    id,
    title: media.title,
    titleOriginal: originalTitle,
    poster: media.poster ?? undefined,
    posterOriginal: media.posterOriginal ?? undefined,
    banner: media.banner ?? undefined,
    bannerOriginal: media.bannerOriginal ?? undefined,
    rating: media.rating ?? 0,
    votes: new Intl.NumberFormat("ru-RU").format(media.votes ?? 0),
    votesCount: media.votes ?? 0,
    ageRating: media.ageRating ?? undefined,
    entry: null,
    progress: { done: 0, total: totalEpisodes },
    names: {
      ru: media.title,
      en: media.titleEn ?? media.aliases[0] ?? "",
      uk: media.titleUk ?? "",
      original: originalTitle,
      alternatives: media.aliases.filter(
        (alias) => alias !== media.titleEn && alias !== media.titleUk,
      ),
    },
    info: [
      [text.filters.kind, type],
      [text.detail.year, media.year ? String(media.year) : ""],
      [text.detail.status, STATUS_LABELS[media.status] ?? media.status],
      [text.detail.ageRatingLabel, media.ageRating ?? ""],
      [text.detail.episodeDuration, episodeMinutes ? `${episodeMinutes} мин` : ""],
      [text.detail.episodesCount, totalEpisodes ? String(totalEpisodes) : ""],
    ].filter((pair): pair is [string, string] => pair[1] !== ""),
    tags: media.genres,
    description: media.description ?? "",
    related: [],
    franchiseCards: franchiseCards(source, currentYear),
    similar: similarCards(source.similar),
    mainChars: characterCards(media.characters, "main"),
    sideChars: characterCards(media.characters, "support"),
  };
}
