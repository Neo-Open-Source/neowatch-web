import { apiOrigin } from "./config";

export type ImageVariant = "thumb" | "card" | "detail" | "full";

const YANI: Record<ImageVariant, readonly [size: string, extension: string]> = {
  thumb: ["medium", "webp"],
  card: ["big", "webp"],
  detail: ["big", "webp"],
  full: ["full", "jpg"],
};

const TMDB: Record<ImageVariant, string> = {
  thumb: "w342",
  card: "w342",
  detail: "w500",
  full: "w1280",
};

const SHIKIMORI: Record<ImageVariant, string> = {
  thumb: "x96",
  card: "x250",
  detail: "x500",
  full: "original",
};

function yani(path: string, variant: ImageVariant): string {
  const match = /^\/image\/yani\/poster\/[^/]+\/(.+?)(\.[a-z]+)$/i.exec(path);
  if (match === null) return path;
  const base = match[1];
  if (base === undefined) return path;
  const [size, extension] = YANI[variant];
  return `/image/yani/poster/${size}/${base}.${extension}`;
}

function sized(path: string, provider: string, sizes: Record<ImageVariant, string>, variant: ImageVariant): string {
  const pattern = new RegExp(`^/image/${provider}/([a-z]+)/[^/]+/(.+)$`);
  const match = pattern.exec(path);
  if (match === null) return path;
  const [, type, key] = match;
  if (type === undefined || key === undefined) return path;
  return `/image/${provider}/${type}/${sizes[variant]}/${key}`;
}

function resized(path: string, variant: ImageVariant): string {
  if (variant === "full") return path;
  if (path.startsWith("/image/yani/poster/")) return yani(path, variant);
  if (path.startsWith("/image/tmdb/")) return sized(path, "tmdb", TMDB, variant);
  if (path.startsWith("/image/shikimori/")) return sized(path, "shikimori", SHIKIMORI, variant);
  return path;
}

export function imageSrc(
  url: string | null | undefined,
  variant: ImageVariant = "full",
): string | undefined {
  if (url === null || url === undefined || url === "") return undefined;
  const path = resized(url, variant);
  if (!path.startsWith("/image/")) return undefined;
  return `${apiOrigin()}${path}`;
}

const TMDB_SET: readonly (readonly [size: string, width: number])[] = [
  ["w342", 342],
  ["w500", 500],
  ["w780", 780],
  ["w1280", 1280],
];

export function imageSrcSet(url: string | null | undefined): string | undefined {
  if (url === null || url === undefined || !url.startsWith("/image/tmdb/")) return undefined;
  const match = /^\/image\/tmdb\/([a-z]+)\/[^/]+\/(.+)$/.exec(url);
  if (match === null) return undefined;
  const [, type, key] = match;
  if (type === undefined || key === undefined) return undefined;
  const origin = apiOrigin();
  return TMDB_SET.map(([size, width]) => `${origin}/image/tmdb/${type}/${size}/${key} ${String(width)}w`).join(", ");
}
