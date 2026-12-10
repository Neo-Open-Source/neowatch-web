import type { EpisodeItem } from "../../data/types";
import { formatLabel, text } from "../text";
import { dateKey } from "../dates";
import type { ScheduleItem } from "./catalog";

const timeFmt = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const weekdayFmt = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const monthFmt = new Intl.DateTimeFormat("ru-RU", { month: "short" });
const capital = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

export function toEpisodeItems(items: readonly ScheduleItem[]): EpisodeItem[] {
  return items.map((item) => {
    const date = new Date(item.at);
    // Date-only entries are stored at UTC midnight; show no time for them.
    const hasTime = date.getUTCHours() !== 0 || date.getUTCMinutes() !== 0;
    return {
      key: String(item.id),
      title: item.title,
      poster: item.poster,
      posterOriginal: item.posterOriginal,
      kind: item.kind,
      season: item.season,
      label:
        item.episode !== null
          ? item.season !== null && item.season > 0
            ? `${text.calendar.season} ${item.season} · ${text.calendar.episode} ${item.episode}`
            : `${text.calendar.episode} ${item.episode}`
          : formatLabel(item.format, text.kinds[item.kind as keyof typeof text.kinds]),
      time: hasTime ? timeFmt.format(date) : "",
      finale: item.finale,
      day: String(date.getDate()),
      month: capital(monthFmt.format(date).replace(".", "")),
      weekday: capital(weekdayFmt.format(date).replace(".", "")),
      date: dateKey(date),
    };
  });
}
