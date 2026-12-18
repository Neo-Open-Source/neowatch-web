import { actions } from "astro:actions";
import { bindEach } from "../lib/client/bind";
import { lockScroll, unlockScroll } from "../lib/client/scroll-lock";
import "./filters";

const bindPanel = (catalog: HTMLElement, signal: AbortSignal): void => {
  const panel = catalog.querySelector<HTMLElement>("[data-catalog-panel]");
  if (panel === null) return;
  const openers = [...document.querySelectorAll<HTMLElement>("[data-catalog-filters-open]")];
  const scrim = catalog.querySelector<HTMLElement>("[data-catalog-scrim]");
  const isOpen = (): boolean => panel.dataset.open === "true";

  const setOpen = (open: boolean): void => {
    if (open === isOpen()) return;
    panel.dataset.open = String(open);
    for (const opener of openers) opener.setAttribute("aria-expanded", String(open));
    if (scrim) scrim.dataset.open = String(open);
    if (open) lockScroll();
    else unlockScroll();
  };

  for (const opener of openers) {
    opener.addEventListener("click", () => setOpen(!isOpen()), { signal });
  }
  scrim?.addEventListener("click", () => setOpen(false), { signal });
  panel
    .querySelector("[data-catalog-filters-close]")
    ?.addEventListener("click", () => setOpen(false), { signal });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") setOpen(false);
    },
    { signal },
  );

  for (const chip of catalog.querySelectorAll<HTMLElement>("[data-chip-open]")) {
    chip.addEventListener(
      "click",
      () => {
        const key = chip.dataset.chipOpen ?? "";
        setOpen(true);
        const door = panel.querySelector<HTMLElement>(`[data-door-open="${key}"]`);
        if (door) door.click();
        else panel.querySelector(`[data-filter-anchor="${key}"]`)?.scrollIntoView({ block: "start" });
      },
      { signal },
    );
  }
};

const bindView = (catalog: HTMLElement, signal: AbortSignal): void => {
  const grid = catalog.querySelector<HTMLElement>("[data-view-grid]");
  const list = catalog.querySelector<HTMLElement>("[data-view-list]");
  const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-view-set]")];
  if (grid === null || list === null) return;

  const loadDescription = async (row: HTMLElement): Promise<void> => {
    const description = row.querySelector<HTMLElement>("[data-card-description]");
    if (description === null || !description.hidden) return;
    const { data, error } = await actions.catalog.description({ id: row.dataset.key ?? "" });
    if (error || data.description === null) return;
    description.textContent = data.description;
    description.hidden = false;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        void loadDescription(entry.target as HTMLElement);
      }
    },
    { rootMargin: "200px" },
  );
  signal.addEventListener("abort", () => observer.disconnect());

  const setView = (view: string | undefined): void => {
    const isList = view === "list";
    grid.classList.toggle("hidden", isList);
    grid.classList.toggle("grid", !isList);
    list.classList.toggle("hidden", !isList);
    list.classList.toggle("flex", isList);
    observer.disconnect();
    if (isList) {
      for (const row of list.querySelectorAll<HTMLElement>("[data-key]")) observer.observe(row);
    }
    for (const button of buttons) {
      const active = button.dataset.viewSet === view;
      button.classList.toggle("text-accent", active);
      button.classList.toggle("text-muted", !active);
      button.setAttribute("aria-pressed", String(active));
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => setView(button.dataset.viewSet), { signal });
  }
};

bindEach<HTMLElement>("[data-catalog]", (catalog, signal) => {
  bindPanel(catalog, signal);
  bindView(catalog, signal);
  return undefined;
});
