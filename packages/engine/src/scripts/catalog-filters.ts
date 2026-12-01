import { bindEach } from "../lib/client/bind";
import { lockScroll, unlockScroll } from "../lib/client/scroll-lock";

bindEach<HTMLElement>("[data-filters]", (root) => {
  const panels = [...root.querySelectorAll<HTMLElement>("[data-filters-genres]")];
  if (panels.length === 0) return undefined;
  const close = (): void => {
    for (const panel of panels) panel.dataset.state = "closed";
  };
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-filters-open]")) {
    button.addEventListener("click", () => {
      const door = button.dataset.filtersOpen;
      close();
      const panel = panels.find((item) => item.dataset.filtersDoor === door);
      if (panel !== undefined) panel.dataset.state = "open";
    });
  }
  for (const panel of panels) {
    for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-filters-back]")) {
      button.addEventListener("click", close);
    }
    const search = panel.querySelector<HTMLInputElement>("[data-genres-search]");
    search?.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase("ru");
      for (const row of panel.querySelectorAll<HTMLElement>("[data-genre-row]")) {
        row.hidden = !row.textContent?.toLocaleLowerCase("ru").includes(query);
      }
    });
    panel.querySelector<HTMLButtonElement>("[data-genres-clear]")?.addEventListener("click", () => {
      for (const box of panel.querySelectorAll<HTMLInputElement>("[data-genre-checkbox]")) {
        box.checked = false;
      }
    });
    panel.querySelector<HTMLButtonElement>("[data-genres-choose]")?.addEventListener("click", close);
  }
  return undefined;
});

bindEach<HTMLElement>("[data-search-filters]", (drawer) => {
  const panels = [...drawer.querySelectorAll<HTMLElement>("[data-filters-genres]")];
  const back = drawer.querySelector<HTMLButtonElement>("[data-filters-back-drawer]");
  if (panels.length === 0 || back === null) return undefined;
  back.addEventListener("click", () => {
    for (const panel of panels) panel.dataset.state = "closed";
  });
  return undefined;
});

bindEach<HTMLElement>("[data-catalog]", (catalog) => {
  const rail = catalog.querySelector<HTMLElement>("[data-filters]");
  const filterOpen = catalog.querySelector<HTMLButtonElement>("[data-catalog-filters-open]");
  if (rail !== null && filterOpen !== null) {
    const setOpen = (open: boolean): void => {
      rail.dataset.mobileOpen = String(open);
      filterOpen.setAttribute("aria-expanded", String(open));
      if (open) lockScroll();
      else unlockScroll();
    };
    filterOpen.addEventListener("click", () => setOpen(rail.dataset.mobileOpen !== "true"));
    rail.querySelector("[data-catalog-filters-close]")?.addEventListener("click", () => setOpen(false));
    rail.querySelector("[data-filters-apply]")?.addEventListener("click", () => setOpen(false));
    rail.querySelector("[data-filters-reset]")?.addEventListener("click", () => setOpen(false));
  }

  const grid = catalog.querySelector<HTMLElement>("[data-view-grid]");
  const list = catalog.querySelector<HTMLElement>("[data-view-list]");
  const buttons = [...catalog.querySelectorAll<HTMLButtonElement>("[data-view-set]")];
  if (grid !== null && list !== null && buttons.length > 0) {
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const isList = button.dataset.viewSet === "list";
        const target = isList ? list : grid;
        const other = isList ? grid : list;
        other.classList.add("hidden");
        other.classList.remove("grid", "flex");
        target.classList.remove("hidden");
        target.classList.add(isList ? "flex" : "grid");
        for (const item of buttons) {
          const active = item === button;
          item.classList.toggle("text-accent", active);
          item.classList.toggle("text-muted", !active);
          item.setAttribute("aria-pressed", String(active));
        }
      });
    }
  }

  const apply = document.querySelector<HTMLButtonElement>("[data-filters-apply]");
  const reset = document.querySelector<HTMLButtonElement>("[data-filters-reset]");
  if (apply === null || reset === null) return undefined;

  const collect = (): URLSearchParams => {
    const params = new URLSearchParams(location.search);
    const from = document.querySelector<HTMLInputElement>("[data-filter-year-from]")?.value ?? "";
    const to = document.querySelector<HTMLInputElement>("[data-filter-year-to]")?.value ?? "";
    if (from) params.set("yearFrom", from);
    else params.delete("yearFrom");
    if (to) params.set("yearTo", to);
    else params.delete("yearTo");

    for (const box of document.querySelectorAll<HTMLInputElement>("[data-filter-checkbox]:checked")) {
      params.set(box.dataset.filterParam ?? "genre", box.value);
    }

    params.delete("country");
    params.delete("genre");
    params.delete("tag");
    for (const box of document.querySelectorAll<HTMLInputElement>("[data-genre-checkbox]:checked")) {
      params.append(box.name === "country" ? "country" : box.name === "tag" ? "tag" : "genre", box.value);
    }
    return params;
  };

  apply.addEventListener("click", () => {
    const params = collect();
    location.href = `${location.pathname}?${params.toString()}`;
  });
  reset.addEventListener("click", () => {
    const params = new URLSearchParams(location.search);
    for (const key of ["yearFrom", "yearTo", "format", "ageRating", "status", "genre", "tag", "country"]) params.delete(key);
    location.href = `${location.pathname}?${params.toString()}`;
  });

  const wrapper = document.querySelector<HTMLElement>("[data-filter-year]");
  if (wrapper !== null) {
    const from = document.querySelector<HTMLInputElement>("[data-filter-year-from]");
    const to = document.querySelector<HTMLInputElement>("[data-filter-year-to]");
    if (from !== null && from instanceof HTMLInputElement) from.value = wrapper.dataset.from ?? "";
    if (to !== null && to instanceof HTMLInputElement) to.value = wrapper.dataset.to ?? "";
  }

  return undefined;
});
