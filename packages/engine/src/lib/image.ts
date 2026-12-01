import { apiOrigin } from "./config";

export function imageSrc(url: string | null | undefined): string | undefined {
  if (url === null || url === undefined || url === "") return undefined;
  return url.startsWith("/image/") ? `${apiOrigin()}${url}` : url;
}
