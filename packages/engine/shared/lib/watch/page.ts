import type { Api } from "../api";
import { ApiError } from "../api/client";
import type { MediaDetail } from "../api/catalog";
import { mediaId } from "../media-url";
import { statusLabel, text } from "../text";
import type { WatchEpisodeView, WatchPlayerView, WatchProviderView, WatchTrackView } from "./types";

const EPISODE_PAGE = 40;
const FALLBACK_EPISODES = [1, 2, 3, 4, 5, 6, 7, 8];
const SUBTITLE = /суб|sub/i;
const TRACK_PREFIX = /^(озвучка|дубляж|субтитры|subtitles?|subs?)\s+/i;
const PROVIDER_PREFIX = /^Плеер\s+/i;

export type EpisodeWindow = {
  slug: string;
  episodes: WatchEpisodeView[];
  season: number | null;
  seasons: number[];
  current: number | null;
  total: number;
  next: number | null;
};

export type WatchPage = {
  site: "neoani" | "neowatch";
  slug: string;
  title: string;
  description: string;
  banner: string | undefined;
  meta: string;
  rating: number;
  votes: string;
  poster: string | undefined;
  season: number | null;
  seasons: number[];
  episode: number | null;
  providers: WatchProviderView[];
  tracks: WatchTrackView[];
  initialPlayer: WatchPlayerView | null;
  episodes: WatchEpisodeView[];
  episodeNumbers: number[];
  episodesTotal: number;
  episodesNext: number | null;
};

type SeasonPlayer = {
  season: number | null;
  episode: number | null;
};

type PlayerEntry = MediaDetail["players"][number];

function playersForSeason<T extends SeasonPlayer>(players: readonly T[], season: number | null): T[] {
  if (season === null) return [...players];
  return [
    ...players.filter((player) => player.season === season),
    ...players.filter((player) => player.season === null),
  ];
}

function episodeNumbers(players: readonly SeasonPlayer[]): number[] {
  return [
    ...new Set(
      players.flatMap((player) =>
        player.episode === null || player.episode <= 0 ? [] : [player.episode],
      ),
    ),
  ].sort((a, b) => a - b);
}

export async function loadWatchPage(
  api: Api,
  slug: string,
  search: URLSearchParams,
  preferredVoice?: string | null | undefined,
): Promise<WatchPage | null> {
  const id = mediaId(slug);
  if (id === undefined) return null;

  const seasonParam = positiveInt(search.get("season"));
  const episodeParam = positiveInt(search.get("episode"));
  const media = await api.catalog
    .media(id, { season: seasonParam, episode: episodeParam })
    .catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    });
  if (media === null) return null;

  const season = resolveSeason(media, seasonParam);
  const seasonPlayers = playersForSeason(media.players, season);
  const availableEpisodes = seasonPlayers.flatMap((player) =>
    player.episode !== null && player.episode > 0 ? [player.episode] : [],
  );
  const numbered = availableEpisodes.length > 0;
  const firstEpisode = numbered ? Math.min(...availableEpisodes) : null;
  const lastEpisode = numbered ? Math.max(...availableEpisodes) : null;
  const requested = episodeParam ?? firstEpisode;
  const episode =
    requested === null || firstEpisode === null || lastEpisode === null
      ? null
      : Math.min(Math.max(requested, firstEpisode), lastEpisode);
  const episodePlayers =
    episode === null ? [] : seasonPlayers.filter((player) => player.episode === episode);
  // Voice tracks without a season (Amedia, TVShows) are the other translations
  // of the same title. They must stay in the list even when the current episode
  // has its own players, otherwise the panel silently loses them.
  const selected =
    episode === null && numbered
      ? []
      : [...episodePlayers, ...seasonPlayers.filter((player) => player.season === null)];
  const { providers, tracks, initialPlayer } = groupTracks(selected, preferredVoice);

  const played = media.episodes.length > 0 ? media.episodes : episodeNumbers(seasonPlayers);
  const playedNumbers =
    played.length > 0
      ? played
      : media.kind === "movie" || media.format === "MOVIE"
        ? []
        : FALLBACK_EPISODES;
  const start = windowStart(
    playedNumbers.length,
    episode === null ? -1 : playedNumbers.indexOf(episode),
    positiveInt(search.get("episodeFrom")),
  );
  const windowNumbers = playedNumbers.slice(start, start + EPISODE_PAGE);
  const from = windowNumbers[0];
  const to = windowNumbers.at(-1);
  const stills =
    from === undefined || to === undefined
      ? []
      : await api.catalog.stills(id, { season, from, to }).catch(() => []);

  return {
    site: media.library === "neoani" ? "neoani" : "neowatch",
    slug,
    title: media.title,
    description: media.description ?? "",
    banner: media.banner ?? media.poster ?? undefined,
    meta: metaLine(media),
    rating: media.rating ?? 0,
    votes: new Intl.NumberFormat("ru-RU").format(media.votes ?? 0),
    poster: media.poster ?? undefined,
    season,
    seasons: [...new Set(media.seasonStats.map((stat) => stat.season))].sort((a, b) => a - b),
    episode,
    providers,
    tracks,
    initialPlayer,
    episodes: episodeViews(windowNumbers, stills, media),
    episodeNumbers: playedNumbers,
    episodesTotal: playedNumbers.length,
    episodesNext:
      start + windowNumbers.length < playedNumbers.length ? start + windowNumbers.length : null,
  };
}

export async function loadEpisodeWindow(
  api: Api,
  slug: string,
  search: URLSearchParams,
): Promise<EpisodeWindow | null> {
  const id = mediaId(slug);
  if (id === undefined) return null;
  const season = positiveInt(search.get("season"));
  const from = positiveInt(search.get("episodeFrom"));
  const result = await api.catalog
    .episodes(id, {
      ...(season === null ? {} : { season }),
      ...(from === null ? {} : { from }),
      limit: EPISODE_PAGE,
    })
    .catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    });
  if (result === null) return null;
  return {
    slug,
    episodes: result.items.map((item) => ({
      number: item.number,
      image: item.image ?? result.banner,
      original: item.original ?? result.bannerOriginal,
      available: item.available,
    })),
    season: result.season,
    seasons: result.seasons,
    current: positiveInt(search.get("episode")),
    total: result.total,
    next: result.next,
  };
}

function resolveSeason(media: MediaDetail, requested: number | null): number | null {
  if (requested !== null) return requested;
  const seasons = media.seasonStats
    .map((stat) => stat.season)
    .filter((value) => value > 0)
    .sort((a, b) => a - b);
  const served = media.players.find((player) => player.season !== null)?.season ?? null;
  return seasons[0] ?? served ?? media.seasonStats[0]?.season ?? null;
}

function positiveInt(value: string | null): number | null {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function windowStart(total: number, activeIndex: number, requested: number | null): number {
  const maxStart = Math.max(0, total - EPISODE_PAGE);
  if (requested !== null) return Math.min(requested, maxStart);
  const centered = Math.max(0, activeIndex - Math.floor(EPISODE_PAGE / 2));
  return Math.min(centered, maxStart);
}

function episodeViews(
  numbers: number[],
  stills: readonly { episode: number | null; url: string; original?: string | null }[],
  media: MediaDetail,
): WatchEpisodeView[] {
  const byEpisode = new Map(
    stills.flatMap((image) => (image.episode === null ? [] : [[image.episode, image] as const])),
  );
  return numbers.map((number) => ({
    number,
    image: byEpisode.get(number)?.url ?? media.banner ?? media.poster ?? null,
    original: byEpisode.get(number)?.original ?? media.bannerOriginal ?? media.posterOriginal ?? null,
    available: true,
  }));
}

function metaLine(media: MediaDetail): string {
  return [text.kinds[media.kind], statusLabel(media.status), media.year === null ? "" : String(media.year)]
    .filter(Boolean)
    .join(" ");
}

function groupTracks(
  players: MediaDetail["players"],
  preferred?: string | null | undefined,
): {
  providers: WatchProviderView[];
  tracks: WatchTrackView[];
  initialPlayer: WatchPlayerView | null;
} {
  const providers = new Map<string, WatchProviderView>();
  const trackMap = new Map<string, WatchTrackView>();

  for (const player of players) {
    const providerId = (player.provider || "YummyTV").replace(PROVIDER_PREFIX, "");
    const label = trackLabel(player.translation, providerId);
    if (label === "Озвучка" && isDuplicateDefaultVoice(players, player)) continue;
    const kind = SUBTITLE.test(label) ? "subtitle" : "voice";
    const key = `${kind}:${label.toLocaleLowerCase("ru")}`;
    const track: WatchTrackView =
      trackMap.get(key) ?? { id: `t${trackMap.size + 1}`, label, kind, players: {} };
    track.players[providerId] = { url: player.url, sourceId: player.sourceId ?? null };
    trackMap.set(key, track);
    providers.set(providerId, { id: providerId, label: providerId });
  }

  const providerList = [...providers.values()];
  const trackList = [...trackMap.values()];
  const wanted = preferred?.trim().toLocaleLowerCase("ru");
  if (wanted !== undefined && wanted !== "") {
    const index = trackList.findIndex((item) => item.label.toLocaleLowerCase("ru") === wanted);
    if (index > 0) trackList.unshift(...trackList.splice(index, 1));
  }

  const first = trackList[0];
  const source = providerList.find((provider) => first?.players[provider.id] !== undefined);
  if (source !== undefined && source !== providerList[0]) {
    providerList.unshift(...providerList.splice(providerList.indexOf(source), 1));
  }
  return {
    providers: providerList,
    tracks: trackList,
    initialPlayer:
      first?.players[providerList[0]?.id ?? ""] ?? Object.values(first?.players ?? {})[0] ?? null,
  };
}

// Alloha labels its default iframe "Озвучка"; the named track for the same
// episode is that very voice with a translation id, so showing both is a lie.
function isDuplicateDefaultVoice(
  players: readonly PlayerEntry[],
  current: PlayerEntry,
): boolean {
  const base = bareUrl(current.url);
  return players.some(
    (player) =>
      player !== current &&
      player.provider === current.provider &&
      player.season === current.season &&
      player.episode === current.episode &&
      player.translation !== "" &&
      player.translation !== "Озвучка" &&
      bareUrl(player.url) === base,
  );
}

function bareUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("translation");
    return parsed.toString();
  } catch {
    return url;
  }
}

function trackLabel(translation: string, providerId: string): string {
  const raw = translation.trim();
  if (raw === "") return providerId;
  return raw.replace(TRACK_PREFIX, "").trim() || providerId;
}
