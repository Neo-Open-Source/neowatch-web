export type VibixAttributes = Readonly<Record<string, string>>;

export const VIBIX_SDK_SOURCES = [
  "https://graphicslab.io/sdk/v2/rendex-sdk.min.js",
  "https://alt.graphicslab.io/sdk/v2/rendex-sdk.min.js",
] as const;

const VIBIX_PATH = /^\/(\d+)\/(embed|embed-serials|embed-kp|embed-imdb)\/([^/?#]+)/i;

const TYPES: Readonly<Record<string, string>> = {
  embed: "movie",
  "embed-serials": "series",
  "embed-kp": "kp",
  "embed-imdb": "imdb",
};

export function vibixAttributes(url: string | null | undefined): VibixAttributes | null {
  if (url === undefined || url === null) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const match = VIBIX_PATH.exec(parsed.pathname);
  if (match === null) return null;
  const type = TYPES[match[2] ?? ""];
  const id = match[3];
  const publisher = match[1];
  if (type === undefined || id === undefined || publisher === undefined) return null;

  const attributes: Record<string, string> = {
    "data-publisher-id": publisher,
    "data-type": type,
    "data-id": decodeURIComponent(id),
    "data-width": "100%",
    "data-height": "100%",
  };
  const season = parsed.searchParams.get("season");
  if (season !== null && season !== "") attributes["data-season"] = season;
  const episodes = parsed.searchParams.getAll("episode[]");
  if (episodes.length > 0) attributes["data-episodes"] = episodes.join(",");
  const voiceover = parsed.searchParams.get("voiceover");
  if (voiceover !== null && voiceover !== "") {
    attributes["data-voiceover"] = voiceover.replace(/!$/, "");
    if (voiceover.endsWith("!")) attributes["data-voiceover-only"] = "true";
  }
  if (parsed.searchParams.get("hideplaylist") === "true") attributes["data-hideplaylist"] = "true";
  if (parsed.searchParams.get("norewind") === "true") attributes["data-norewind"] = "true";
  return attributes;
}
