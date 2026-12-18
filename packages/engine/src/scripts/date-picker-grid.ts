import { dateKey, months, weekdays } from "../lib/dates";
import prevYearIcon from "../icons/date-prev-year.svg?raw";
import prevIcon from "../icons/date-prev.svg?raw";
import nextIcon from "../icons/date-next.svg?raw";
import nextYearIcon from "../icons/date-next-year.svg?raw";

const NAV =
  "grid size-7 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";
const MUTED_CELL = "h-8 w-8";
const CELLS = 42;

export interface DateRange {
  min: string;
  max: string;
  available?: ReadonlySet<string>;
}

export function monthGridHtml(
  view: Date,
  selectedKey: string,
  range?: DateRange,
  showClear = true,
): string {
  const year = view.getFullYear();
  const month = view.getMonth();
  const startShift = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const viewKey = (date: Date): string => dateKey(date);
  const canPrev = range === undefined || viewKey(new Date(year, month, 0)) >= range.min;
  const canNext = range === undefined || viewKey(new Date(year, month + 1, 1)) <= range.max;

  const cells: string[] = [];
  for (let i = 0; i < startShift; i += 1) cells.push(`<span class="${MUTED_CELL}"></span>`);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const value = dateKey(new Date(year, month, day));
    const blocked =
      range !== undefined &&
      (value < range.min || value > range.max || (range.available !== undefined && !range.available.has(value)));
    const classes = blocked
      ? "text-faint/40 cursor-not-allowed"
      : value === selectedKey
        ? "bg-accent-strong text-on-accent font-semibold"
        : "text-ink hover:bg-surface-hover";
    cells.push(
      `<button class="grid h-8 w-8 place-items-center rounded-sm text-caption transition-colors ${classes}" type="button" data-date-day="${value}"${blocked ? " disabled" : ""}>${day}</button>`,
    );
  }
  while (cells.length < CELLS) cells.push(`<span class="${MUTED_CELL}"></span>`);

  return `
    <div class="flex items-center justify-between gap-2 pb-3">
      <button class="${NAV}" type="button" data-date-prev-year aria-label="Предыдущий год"${canPrev ? "" : " disabled"}>${prevYearIcon}</button>
      <button class="${NAV}" type="button" data-date-prev aria-label="Предыдущий месяц"${canPrev ? "" : " disabled"}>${prevIcon}</button>
      <span class="flex-1 text-center text-ui font-medium text-ink">${months[month]} ${year}</span>
      <button class="${NAV}" type="button" data-date-next aria-label="Следующий месяц"${canNext ? "" : " disabled"}>${nextIcon}</button>
      <button class="${NAV}" type="button" data-date-next-year aria-label="Следующий год"${canNext ? "" : " disabled"}>${nextYearIcon}</button>
    </div>
    <div class="grid grid-cols-7 gap-0.5 pb-1">
      ${weekdays.map((day) => `<span class="grid h-7 place-items-center text-micro text-faint">${day}</span>`).join("")}
    </div>
    <div class="grid grid-cols-7 gap-0.5">${cells.join("")}</div>
    <div class="mt-2 flex items-center pt-2">
      ${showClear ? '<button class="rounded-sm px-1.5 py-1 text-caption text-faint transition-colors hover:text-ink" type="button" data-date-clear>Очистить</button>' : ""}
      <button class="ml-auto rounded-sm px-1.5 py-1 text-caption text-muted transition-colors hover:text-ink" type="button" data-date-today>Сегодня</button>
    </div>
  `;
}
