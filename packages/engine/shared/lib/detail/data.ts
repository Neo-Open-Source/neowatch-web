import type { DetailData } from "../../data/types";
import type { DetailCard, DetailPayload } from "../api/catalog";
import type { PosterItem } from "../poster-item";
import { formatLabel, statusLabel, text } from "../text";
import { detailExtra } from "../text/detail-extra";

function posterCard(card: DetailCard): PosterItem {
  return {
    key: card.id === null ? card.title : String(card.id),
    id: card.id ?? 0,
    kind: card.kind,
    format: card.format,
    title: card.title,
    titleEnglish: card.titleEn ?? null,
    titleOriginal: card.originalTitle ?? null,
    year: card.year,
    poster: card.poster,
    posterOriginal: card.posterOriginal,
    rating: card.rating,
    genresRu: card.genres,
    ageRating: null,
    description: null,
    badge: card.badge === null ? undefined : (text.detail.relations[card.badge] ?? card.badge),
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
    [
      text.detail.episodeDuration,
      payload.minutes === null ? "" : `${payload.minutes} ${detailExtra.minutes}`,
    ],
    ...(payload.kind === "movie"
      ? []
      : ([
          [
            text.detail.seasonsCount,
            payload.seasons !== null && payload.seasons > 1 ? String(payload.seasons) : "",
          ],
          [
            text.detail.episodesCount,
            payload.episodes === null ? "" : String(payload.episodes),
          ],
        ] as [string, string][])),
  ];
  return rows.filter(([, value]) => value !== "");
}

const CREW_ORDER = ["director", "writer", "composer", "cinematographer", "producer", "studio"];

function crewGroups(
  staff: { name: string; roles: string[] }[],
): DetailData["staffCrew"] {
  const groups = new Map<string, string[]>();
  for (const person of staff) {
    for (const role of person.roles) {
      if (role === "cast") continue;
      const names = groups.get(role) ?? [];
      if (!names.includes(person.name)) names.push(person.name);
      groups.set(role, names);
    }
  }
  return [...groups.entries()]
    .sort(([a], [b]) => {
      const indexA = CREW_ORDER.indexOf(a);
      const indexB = CREW_ORDER.indexOf(b);
      return (indexA < 0 ? CREW_ORDER.length : indexA) - (indexB < 0 ? CREW_ORDER.length : indexB);
    })
    .map(([role, names]) => ({
      role: text.detail.staffRoles[role] ?? role,
      names,
    }));
}

export function toDetailData(payload: DetailPayload): DetailData {
  const episodes = payload.episodes ?? 0;
  return {
    id: String(payload.id),
    kind: payload.kind,
    externalIds: payload.externalIds,
    title: payload.title,
    titleOriginal: payload.originalTitle ?? "",
    poster: payload.poster ?? undefined,
    posterOriginal: payload.posterOriginal ?? undefined,
    banner: payload.banner ?? undefined,
    bannerOriginal: payload.bannerOriginal ?? undefined,
    rating: payload.rating ?? 0,
    ratings: payload.ratings ?? [],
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
    staffCast: (payload.staff ?? [])
      .filter((person) => person.roles.includes("cast"))
      .map((person) => ({
        name: person.name,
        role: "",
        va: "",
        image: person.image ?? undefined,
      })),
    staffCrew: crewGroups(payload.staff ?? []),
  };
}
