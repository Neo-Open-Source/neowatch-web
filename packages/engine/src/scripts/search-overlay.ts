import { actions } from "astro:actions";
import { bindEach } from "../lib/client/bind";
import { createSearchOverlay } from "../lib/search/controller";
import { trackViewport } from "../lib/search/viewport";
import type { SearchResultPage } from "../lib/search/types";

trackViewport();

bindEach<HTMLElement>("[data-search-overlay]", (_overlay, signal) => {
  if (_overlay.dataset.searchBound === "1") return undefined;
  _overlay.dataset.searchBound = "1";
  signal.addEventListener("abort", () => {
    delete _overlay.dataset.searchBound;
  });
  const overlay = createSearchOverlay(async ({ q, page, filters }) => {
    const { data, error } = await actions.catalog.search({ q, page, filters });
    if (error || !data) throw new Error("search failed");
    return data as SearchResultPage;
  }, signal);
  if (!overlay) return undefined;

  const readFilters = () => {
    const root = _overlay.querySelector<HTMLElement>("[data-filters]");
    if (!root) return {};
    const value = (param: string): string | undefined => {
      const box = root.querySelector<HTMLInputElement>(
        `[data-filter-param="${param}"]:checked`,
      );
      return box?.value || undefined;
    };
    const numberValue = (param: string): number | undefined => {
      const raw = root.querySelector<HTMLInputElement>(param)?.value.trim() ?? "";
      if (raw === "") return undefined;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : undefined;
    };
    const genres = [...root.querySelectorAll<HTMLInputElement>("[data-genre-checkbox]:checked")].map(
      (box) => box.value,
    );
    const countries = [...root.querySelectorAll<HTMLInputElement>('[name="country"]:checked')].map(
      (box) => box.value,
    );
    const tagValues = [...root.querySelectorAll<HTMLInputElement>('[name="tag"]:checked')].map(
      (box) => box.value,
    );
    return {
      yearFrom: numberValue("[data-filter-year-from]"),
      yearTo: numberValue("[data-filter-year-to]"),
      format: value("format"),
      ageRating: value("ageRating"),
      status: value("status"),
      genres: genres.length > 0 ? genres : undefined,
      tags: tagValues.length > 0 ? tagValues : undefined,
      countries: countries.length > 0 ? countries : undefined,
    };
  };

  _overlay.addEventListener(
    "change",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (
        target.matches(
          "[data-filter-checkbox], [data-genre-checkbox], [data-filter-year-from], [data-filter-year-to]",
        )
      ) {
        overlay.setFilters(readFilters());
      }
    },
    { signal },
  );

  _overlay.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest("[data-filters-apply]") !== null) {
        overlay.setFilters(readFilters());
        return;
      }
      if (target.closest("[data-genres-clear]") !== null) {
        window.setTimeout(() => overlay.setFilters(readFilters()), 0);
        return;
      }
      if (target.closest("[data-door-reset]") !== null) {
        const door = target.closest<HTMLElement>("[data-door]");
        for (const box of door?.querySelectorAll<HTMLInputElement>("[data-filter-checkbox]") ?? []) {
          box.checked = false;
        }
        overlay.setFilters(readFilters());
        return;
      }
      if (target.closest("[data-filters-reset], [data-door-reset]") !== null) {
        for (const box of _overlay.querySelectorAll<HTMLInputElement>("[data-filter-checkbox]")) {
          box.checked = false;
        }
        for (const input of _overlay.querySelectorAll<HTMLInputElement>(
          "[data-filter-year-from], [data-filter-year-to]",
        )) {
          input.value = "";
        }
        overlay.setFilters({});
      }
    },
    { signal },
  );

  document.addEventListener(
    "click",
    (event) => {
      if (event.target instanceof Element && event.target.closest("[data-search-open]")) overlay.open();
    },
    { signal },
  );

  return undefined;
});
