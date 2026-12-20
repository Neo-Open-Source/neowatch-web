import { apiOrigin } from "./config";
import { imageProxyUrl, proxiedImageUrl, type ImageVariant } from "./image-path";

export type { ImageVariant } from "./image-path";

export function imageSrc(
  url: string | null | undefined,
  variant: ImageVariant = "full",
): string | undefined {
  if (url === null || url === undefined || url === "") return undefined;
  const proxied = proxiedImageUrl(url, variant);
  if (proxied !== null) return proxied;
  if (!url.startsWith("/image/")) return undefined;
  return `${apiOrigin()}${url}`;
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
  const key = match[2];
  if (key === undefined) return undefined;
  return TMDB_SET.map(
    ([size, width]) =>
      `${imageProxyUrl(`https://image.tmdb.org/t/p/${size}/${key}`)} ${width}w`,
  ).join(", ");
}
