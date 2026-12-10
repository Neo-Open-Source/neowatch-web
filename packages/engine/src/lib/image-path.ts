export type ImageVariant = "thumb" | "card" | "detail" | "full";

const IMAGE_ORIGIN = configuredImageOrigin();

function configuredImageOrigin(): string {
  const vars = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
  const baked = vars["PUBLIC_IMAGE_ORIGIN"];
  if (typeof baked === "string" && baked.trim() !== "") return baked.trim().replace(/\/+$/, "");
  return "https://img.neome.uk";
}

export function imageProxyUrl(cdnUrl: string): string {
  const rest = cdnUrl.replace(/^https?:\/\//, "");
  // The proxy strips this marker; Cloudflare only caches paths with an extension.
  const marked = /\.[a-z0-9]{2,5}(\?|$)/i.test(rest) || rest.includes("?") ? rest : `${rest}/.jpg`;
  return `${IMAGE_ORIGIN}/cdn/${marked}`;
}

/** Maps a stored `/image/...` path to the proxied URL for the given variant. */
export function proxiedImageUrl(path: string, variant: ImageVariant): string | null {
  if (path.startsWith(`${IMAGE_ORIGIN}/cdn/`)) return path;
  const direct = directImageUrl(path, variant);
  return direct === null ? null : imageProxyUrl(direct);
}

const YANI_SIZE: Record<ImageVariant, string> = {
  thumb: "medium",
  card: "big",
  detail: "big",
  full: "big",
};

const TMDB_SIZE: Record<ImageVariant, string> = {
  thumb: "w342",
  card: "w342",
  detail: "w500",
  full: "w1280",
};

// Shikimori only stores `x48`, `x96`, `preview` and `original` for posters, and
// nothing but `original` for screenshots, so the larger variants map down.
const SHIKIMORI_SIZE: Record<ImageVariant, string> = {
  thumb: "x96",
  card: "preview",
  detail: "original",
  full: "original",
};

const SHIKIMORI_PATH: Record<string, string> = {
  anime: "animes",
  character: "characters",
  screenshot: "screenshots",
};

const MAL_PATH: Record<string, string> = {
  character: "characters",
  voiceactor: "voiceactors",
};

function decodeRemote(key: string): string | null {
  try {
    const normalized = key.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    return /^https?:\/\//.test(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

/**
 * Maps a stored `/image/...` path to the upstream CDN URL it stands for.
 * Returns null for paths no provider claims.
 */
const OWN_HOSTS = new Set([
  "api.neome.uk",
  "watch.neome.uk",
  "anime.neome.uk",
  "img.neome.uk",
  "w.neome.uk",
  "a.neome.uk",
]);

export function directImageUrl(path: string, variant: ImageVariant): string | null {
  if (/^https?:\/\//.test(path)) {
    let url: URL;
    try {
      url = new URL(path);
    } catch {
      return null;
    }
    // Older localStorage entries hold our own absolute `/image/...` URLs.
    const index = url.pathname.indexOf("/image/");
    if (OWN_HOSTS.has(url.hostname) && index !== -1) {
      return directImageUrl(url.pathname.slice(index), variant);
    }
    return path;
  }

  const parts = path.split("/").filter((part) => part !== "");
  if (parts.length < 4 || parts[0] !== "image") return null;

  const provider = parts[1];
  const type = parts[2];
  if (provider === undefined || type === undefined) return null;

  if (provider === "remote") {
    const key = parts[3];
    return key === undefined ? null : decodeRemote(key);
  }

  if (provider === "yani" && type === "poster") {
    const file = parts[4];
    if (file === undefined) return null;
    const base = file.replace(/\.[a-z0-9]+$/i, "");
    return `https://static.yani.tv/posters/${YANI_SIZE[variant]}/${base}.webp`;
  }

  if (provider === "tmdb") {
    const file = parts[4];
    if (file === undefined) return null;
    return `https://image.tmdb.org/t/p/${TMDB_SIZE[variant]}/${file}`;
  }

  if (provider === "shikimori") {
    const folder = SHIKIMORI_PATH[type];
    const file = parts[4];
    if (folder === undefined || file === undefined) return null;
    const size = type === "screenshot" ? "original" : SHIKIMORI_SIZE[variant];
    return `https://shikimori.io/system/${folder}/${size}/${file}`;
  }

  if (provider === "kp" && type === "poster") {
    const file = parts[3];
    if (file === undefined) return null;
    return `https://st.kp.yandex.net/images/film_big/${file}`;
  }

  if (provider === "kodik" && type === "still") {
    const seria = parts[3];
    const file = parts[4];
    if (seria === undefined || file === undefined) return null;
    return `https://i.kodikres.com/screenshots/seria/${seria}/${file}`;
  }

  if (provider === "tenrai") {
    const folder = MAL_PATH[type];
    const size = parts[3];
    const file = parts[4];
    if (folder === undefined || size === undefined || file === undefined) return null;
    return `https://cdn.myanimelist.net/images/${folder}/${size}/${file}`;
  }

  return null;
}
