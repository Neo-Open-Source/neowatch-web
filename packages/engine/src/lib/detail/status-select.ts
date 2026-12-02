import { attachPopover } from "../client/popover";
import { text, type EntryStatus } from "../text";

interface Options {
  root: HTMLElement;
  signal: AbortSignal;
  get: () => EntryStatus | null;
  set: (status: EntryStatus | null) => void;
}

export interface StatusSelect {
  sync: () => void;
  close: () => void;
}

export function attachStatusSelect({
  root,
  signal,
  get,
  set,
}: Options): StatusSelect | null {
  const trigger = root.querySelector<HTMLButtonElement>("[data-status-trigger]");
  const label = root.querySelector<HTMLElement>("[data-status-label]");
  const list = root.querySelector<HTMLElement>("[data-status-list]");
  if (!trigger || !label || !list) return null;

  const options = [...list.querySelectorAll<HTMLButtonElement>("[data-status-option]")];
  const width = (): void => {
    list.style.setProperty("--nw-select-w", `${Math.round(trigger.getBoundingClientRect().width)}px`);
  };

  const sync = (): void => {
    const active = options.find((option) => (option.dataset.statusOption || null) === get());
    label.textContent = active?.textContent?.replace(/\s+/g, " ").trim() ?? text.detail.choose;
    for (const option of options) {
      const isActive = (option.dataset.statusOption || null) === get();
      option.setAttribute("aria-selected", String(isActive));
      option.classList.toggle("text-ink", isActive);
      option.querySelector<HTMLElement>("[data-check]")?.classList.toggle("hidden", !isActive);
    }
    root.dataset.value = get() ?? "";
  };

  const popover = attachPopover({
    trigger,
    panel: list,
    signal,
    items: () => options,
    beforeOpen: width,
  });

  window.addEventListener(
    "resize",
    () => {
      if (!popover.isOpen()) return;
      width();
      popover.reposition();
    },
    { signal },
  );

  for (const option of options) {
    option.addEventListener("click", () => {
      set((option.dataset.statusOption || null) as EntryStatus | null);
      sync();
      popover.close();
    });
  }

  return { sync, close: popover.close };
}
