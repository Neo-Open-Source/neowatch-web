const MAX_AGE = 60 * 60 * 24 * 365;

function cookieDomain(): string {
  const configured = import.meta.env.PUBLIC_COOKIE_DOMAIN;
  return typeof configured === "string" && configured !== "" ? `; Domain=${configured}` : "";
}

export function readShared(key: string): string | null {
  try {
    const prefix = `${key}=`;
    const item = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    return item === undefined ? null : decodeURIComponent(item.slice(prefix.length));
  } catch {
    return null;
  }
}

export function writeShared(key: string, value: string): void {
  try {
    document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${cookieDomain()}`;
  } catch {
    return;
  }
}

export function removeShared(key: string): void {
  try {
    document.cookie = `${key}=; Path=/; Max-Age=0; SameSite=Lax${cookieDomain()}`;
  } catch {
    return;
  }
}
