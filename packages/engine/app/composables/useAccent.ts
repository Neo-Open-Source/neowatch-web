import type { SiteAccent } from "../types/module";

export function accentStyle(accent: SiteAccent): string {
  const pairs: [string, string][] = [
    ["--nw-accent-brand", accent.base],
    ["--nw-accent-brand-strong", accent.strong],
    ["--nw-on-accent-dark", accent.on],
    ["--nw-accent-text-dark", accent.textDark],
    ["--nw-accent-text-light", accent.textLight],
  ];
  if (accent.light) {
    pairs.push(
      ["--nw-accent-light", accent.light.base],
      ["--nw-accent-light-strong", accent.light.strong],
      ["--nw-on-accent-light", accent.light.on],
    );
  }
  return pairs.map(([name, value]) => `${name}:${value}`).join(";");
}
