import type { DetailData } from "../../data/types";
import type { DetailCard, DetailPayload } from "../api/catalog";
import type { PosterItem } from "../poster-item";
import { formatLabel, statusLabel, text } from "../text";

function posterCard(card: DetailCard): PosterItem {
  return {
    key: card.id === null ? card.title : String(card.id),
    id: card.id ?? 0,
    kind: card.kind,
    format: card.format,
    title: card.title,
    titleEnglish: null,
    titleOriginal: null,
    year: card.year,
    poster: card.poster,
    posterOriginal: card.posterOriginal,
    rating: card.rating,
    genresRu: card.genres,
    ageRating: null,
    description: null,
    badge: card.badge ?? undefined,
    rank: card.rank ?? undefined,
    plainRank: card.rank !== null,
    href: card.id === null ? `/catalog?q=${encodeURIComponent(card.title)}` : undefined,
    available: true,
  };
}

function characterCards(
  characters: DetailPayload["characters"]["main"],
  role: "main" | "support",
): DetailData["mainChars"] {
  const label = role === "main" ? text.detail.roleMain : text.detail.roleSupport;
  return characters.map((character) => ({
    name: character.russian ?? character.name,
    role: label,
    va: character.seiyuu ?? "",
    image: character.image,
    imageOriginal: character.imageOriginal ?? undefined,
    vaImage: character.vaImage ?? undefined,
    vaImageOriginal: character.vaImageOriginal ?? undefined,
  }));
}

function infoRows(payload: DetailPayload): [string, string][] {
  const rows: [string, string][] = [
    [text.filters.kind, formatLabel(payload.format, text.kinds[payload.kind])],
    [text.detail.year, payload.year === null ? "" : String(payload.year)],
    [text.detail.status, statusLabel(payload.status)],
    [text.detail.ageRatingLabel, payload.ageRating ?? ""],
    [text.detail.episodeDuration, payload.minutes === null ? "" : `${payload.minutes} мин`],
    [
      text.detail.seasonsCount,
      payload.seasons !== null && payload.seasons > 1 ? String(payload.seasons) : "",
    ],
    [text.detail.episodesCount, payload.episodes === null ? "" : String(payload.episodes)],
  ];
  return rows.filter(([, value]) => value !== "");
}

export function toDetailData(payload: DetailPayload): DetailData {
  const episodes = payload.episodes ?? 0;
  return {
    id: String(payload.id),
    title: payload.title,
    titleOriginal: payload.originalTitle ?? "",
    poster: payload.poster ?? undefined,
    posterOriginal: payload.posterOriginal ?? undefined,
    banner: payload.banner ?? undefined,
    bannerOriginal: payload.bannerOriginal ?? undefined,
    rating: payload.rating ?? 0,
    votes: new Intl.NumberFormat("ru-RU").format(payload.votes ?? 0),
    votesCount: payload.votes ?? 0,
    ageRating: payload.ageRating ?? undefined,
    entry: null,
    progress: { done: 0, total: episodes },
    names: { ru: payload.title, ...payload.names },
    info: infoRows(payload),
    tags: payload.genres,
    description: payload.description ?? "",
    related: [],
    franchiseCards: payload.franchise.map(posterCard),
    similar: payload.similar.map(posterCard),
    mainChars: characterCards(payload.characters.main, "main"),
    sideChars: characterCards(payload.characters.support, "support"),
  };
}
