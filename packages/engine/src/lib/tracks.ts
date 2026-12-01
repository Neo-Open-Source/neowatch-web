export type TrackKind = "voice" | "subtitle";

export type CanonicalTrack = {
  label: string;
  kind: TrackKind;
};

const ALIASES: Record<string, string> = {
  дублированный: "Дублированный",
  дублированная: "Дублированный",
  дубляж: "Дублированный",
  "профессиональный (дублированный)": "Дублированный",
  "профессиональный дублированный": "Дублированный",
  "профессиональный (многоголосый закадровый)": "Многоголосый",
  "профессиональный многоголосый": "Многоголосый",
  "многоголосый закадровый": "Многоголосый",
  "одноголосый закадровый": "Одноголосый",
  оригинальный: "Оригинал",
  "оригинальная дорожка": "Оригинал",
};

const PREFIX = /^(озвучка|дубляж|субтитры|субтитр|subtitles?|subs?)\s+/i;
const SUBTITLE = /^(субтитры|субтитр|subtitles?|subs?)\b/i;

export function canonicalTrack(raw: string): CanonicalTrack {
  const value = raw.trim();
  const kind: TrackKind = SUBTITLE.test(value) ? "subtitle" : "voice";
  let label = value.replace(PREFIX, "").trim() || value;
  const key = label.toLocaleLowerCase("ru").replace(/\s+/g, " ");
  label = ALIASES[key] ?? label;
  if (kind === "subtitle" && !/суб|sub/i.test(label)) label = `Субтитры ${label}`;
  return { label, kind };
}
