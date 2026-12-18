import { bindEach } from "../lib/client/bind";

const filterParams = ["yearFrom", "yearTo", "genre", "tag", "country", "ageRating", "format", "status"];

const collect = (form: HTMLFormElement): URLSearchParams => {
  const values = new URLSearchParams();
  for (const [key, value] of new FormData(form)) {
    if (typeof value === "string" && value !== "") values.append(key, value);
  }
  return values;
};

bindEach<HTMLFormElement>("[data-filters]", (form, signal) => {
  const searchMode = form.dataset.filterMode === "search";
  const catalog = form.closest<HTMLElement>("[data-catalog]");
  const doors = [...form.querySelectorAll<HTMLElement>("[data-door]")];
  const main = form.querySelector<HTMLElement>("[data-filters-main]");
  let request: AbortController | undefined;
  signal.addEventListener("abort", () => request?.abort(), { once: true });

  const applyCatalogFilters = async (values: URLSearchParams): Promise<void> => {
    if (!catalog) return;
    request?.abort();
    const controller = new AbortController();
    request = controller;

    const params = new URLSearchParams(location.search);
    for (const key of [...filterParams, "page"]) params.delete(key);
    for (const [key, value] of values) params.append(key, value);
    const url = new URL(location.href);
    url.search = params.toString();

    const grid = catalog.querySelector<HTMLElement>("[data-catalog-grid]");
    const list = catalog.querySelector<HTMLElement>("[data-catalog-list]");
    const sentinel = catalog.querySelector<HTMLElement>("[data-catalog-sentinel]");
    if (!grid || !sentinel) return;

    grid.setAttribute("aria-busy", "true");
    grid.classList.add("opacity-60");
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { "x-catalog-fragment": "1" },
      });
      if (!response.ok) throw new Error(`catalog filters: ${response.status}`);
      const source = new DOMParser().parseFromString(await response.text(), "text/html");
      const nextGrid = source.querySelector<HTMLElement>("[data-catalog-grid]");
      const nextList = source.querySelector<HTMLElement>("[data-catalog-list]");
      const nextSentinel = source.querySelector<HTMLElement>("[data-catalog-sentinel]");
      if (!nextGrid || !nextSentinel) throw new Error("catalog filters: fragment missing");

      grid.innerHTML = nextGrid.innerHTML;
      if (list && nextList) list.innerHTML = nextList.innerHTML;
      sentinel.dataset.page = nextSentinel.dataset.page ?? "";
      history.pushState({}, "", url);
      catalog.dispatchEvent(new Event("catalog:filters-updated"));
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.error(error);
      }
    } finally {
      if (!controller.signal.aborted) {
        grid.removeAttribute("aria-busy");
        grid.classList.remove("opacity-60");
      }
    }
  };

  const openDoor = (param: string | null): void => {
    const opening = param !== null;
    if (main !== null) {
      main.inert = opening;
      main.classList.toggle("invisible", opening);
    }
    for (const door of doors) {
      const open = door.dataset.door === param;
      door.dataset.open = String(open);
      door.inert = !open;
      if (!open) continue;
      const search = door.querySelector<HTMLInputElement>("[data-door-search]");
      if (search) search.value = "";
      filterRows(door, "");
    }
  };

  const filterRows = (door: HTMLElement, query: string): void => {
    for (const row of door.querySelectorAll<HTMLElement>("[data-door-row]")) {
      const match = (row.textContent ?? "").toLocaleLowerCase("ru").includes(query);
      row.dataset.hidden = String(!match);
    }
  };

  form.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const opener = target?.closest<HTMLElement>("[data-door-open]");
      if (opener) openDoor(opener.dataset.doorOpen ?? null);
      else if (target?.closest("[data-door-close]")) openDoor(null);
    },
    { signal },
  );

  form.addEventListener(
    "input",
    (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !input.matches("[data-door-search]")) return;
      const door = input.closest<HTMLElement>("[data-door]");
      if (door) filterRows(door, input.value.trim().toLocaleLowerCase("ru"));
    },
    { signal },
  );

  form.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !doors.some((door) => door.dataset.open === "true")) return;
      event.stopPropagation();
      openDoor(null);
    },
    { signal },
  );

  form.addEventListener(
    "change",
    (event) => {
      if (event.target instanceof HTMLInputElement && event.target.name !== "") {
        if (!searchMode) void applyCatalogFilters(collect(form));
      }
    },
    { signal },
  );

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      if (!searchMode) void applyCatalogFilters(collect(form));
    },
    { signal },
  );

  form
    .querySelector("[data-filters-reset]")
    ?.addEventListener("click", () => {
      if (!searchMode) void applyCatalogFilters(new URLSearchParams());
    }, { signal });

  form.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-door-reset]") === null) return;
      const door = target?.closest<HTMLElement>("[data-door]");
      const param = door?.dataset.door;
      if (!door || !param) return;
      for (const checkbox of door.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
        checkbox.checked = false;
      }
      if (!searchMode) {
        const values = collect(form);
        values.delete(param);
        void applyCatalogFilters(values);
      }
    },
    { signal },
  );

  return undefined;
});
