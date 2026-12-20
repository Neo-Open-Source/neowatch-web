import { entryStatuses, type EntryStatus } from "../entry-status";
import { text } from "../text";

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

export interface EntryStatusOption {
  key: EntryStatus;
  label: string;
}

export function entryStatusOptions(): EntryStatusOption[] {
  return entryStatuses.map((key) => ({ key, label: text.entry[key] }));
}

export function entryFrom(
  value: { status: EntryStatus; eps: number; score: number } | null,
): Entry {
  return {
    status: value?.status ?? null,
    eps: value?.eps ?? 0,
    score: value?.score ?? 0,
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
