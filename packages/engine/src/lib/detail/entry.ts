import { statusColor } from "../entry-status";
import type { EntryStatus } from "../text";

export interface Entry {
  status: EntryStatus | null;
  eps: number;
  score: number;
  rewatch: number;
  started: string;
  finished: string;
  notes: string;
  favorite: boolean;
}

export interface PlanButtonRefs {
  menu: HTMLElement;
  label: HTMLElement;
  iconAdd: HTMLElement;
  iconBookmark: HTMLElement;
  remove: HTMLElement | null;
  progress: HTMLElement | null;
  total: number;
  baseLabel: string;
}

export function readEntry(scope: HTMLElement): Entry {
  const status = scope.dataset.entryStatus ?? "";
  return {
    status: status === "" ? null : (status as EntryStatus),
    eps: Number(scope.dataset.entryEps ?? 0),
    score: Number(scope.dataset.entryScore ?? 0),
    rewatch: 0,
    started: "",
    finished: "",
    notes: "",
    favorite: false,
  };
}

export function clearEntry(entry: Entry): void {
  entry.status = null;
  entry.eps = 0;
  entry.score = 0;
}

const dropColors = (element: HTMLElement): void => {
  for (const color of Object.values(statusColor)) element.classList.remove(color);
};

export function paintPlanButton(refs: PlanButtonRefs, entry: Entry): void {
  const has = entry.status !== null;
  refs.iconAdd.classList.toggle("hidden", has);
  refs.iconBookmark.classList.toggle("hidden", !has);

  dropColors(refs.iconBookmark);
  if (entry.status) refs.iconBookmark.classList.add(statusColor[entry.status]);

  const option =
    entry.status === null
      ? null
      : refs.menu.querySelector<HTMLElement>(`[data-status="${entry.status}"]`);
  refs.label.textContent = has
    ? (option?.textContent?.trim() ?? "")
    : refs.baseLabel;

  dropColors(refs.label);
  if (entry.status) refs.label.classList.add(statusColor[entry.status]);

  if (refs.progress) {
    refs.progress.classList.toggle("hidden", refs.total === 0);
    refs.progress.textContent = refs.total > 0 ? `${entry.eps} / ${refs.total}` : "";
  }

  refs.remove?.classList.toggle("hidden", !has);
  refs.remove?.classList.toggle("flex", has);

  for (const item of refs.menu.querySelectorAll<HTMLElement>("[data-status]")) {
    item.classList.toggle("text-ink", item.dataset.status === entry.status);
  }
}
