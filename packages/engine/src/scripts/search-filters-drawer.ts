import { bindEach, initBindings } from "../lib/client/bind";
import "./filters";

let fragment: Promise<string> | null = null;

const loadFragment = (src: string): Promise<string> => {
  fragment ??= fetch(src, { headers: { accept: "text/html" } })
    .then((response) => {
      if (!response.ok) throw new Error(`filters: ${response.status}`);
      return response.text();
    })
    .then((html) => {
      const wrapper = new DOMParser()
        .parseFromString(html, "text/html")
        .querySelector<HTMLElement>("[data-filters-fragment]");
      if (wrapper === null) throw new Error("filters: fragment missing");
      return wrapper.innerHTML;
    })
    .catch((error: unknown) => {
      fragment = null;
      throw error;
    });
  return fragment;
};

bindEach<HTMLElement>("[data-search-overlay]", (overlay, signal) => {
  const drawer = overlay.querySelector<HTMLElement>("[data-search-filters]");
  const body = drawer?.querySelector<HTMLElement>("[data-filters-body]");
  if (!drawer || !body) return undefined;

  const openers = [...overlay.querySelectorAll<HTMLElement>("[data-search-filters-open]")];
  const closeButton = drawer.querySelector<HTMLElement>("[data-search-filters-close]");
  const title = drawer.querySelector<HTMLElement>("[data-filters-title]");
  const headerBack = drawer.querySelector<HTMLButtonElement>("[data-filters-back-drawer]");
  const headerSearch = drawer.querySelector<HTMLElement>("[data-filters-search]");
  const headerSearchInput = drawer.querySelector<HTMLInputElement>("[data-filters-search-input]");
  const src = drawer.dataset.filtersSrc ?? "/search-filters";
  let loading = false;

  const showError = (): void => {
    const template = overlay.querySelector<HTMLTemplateElement>("[data-filters-error-template]");
    if (template === null) return;
    body.replaceChildren(template.content.cloneNode(true));
    body.querySelector("[data-filters-retry]")?.addEventListener("click", () => void load(), {
      signal,
    });
  };

  const load = async (): Promise<void> => {
    if (loading || body.dataset.loaded === "true") return;
    loading = true;
    try {
      body.innerHTML = await loadFragment(src);
      body.dataset.loaded = "true";
      initBindings(body);
    } catch {
      showError();
    } finally {
      loading = false;
    }
  };

  const isOpen = (): boolean => drawer.dataset.open === "true";

  const setOpen = (open: boolean): void => {
    drawer.dataset.open = String(open);
    for (const opener of openers) opener.setAttribute("aria-expanded", String(open));
    if (open) {
      if (title) title.textContent = title.dataset.defaultTitle ?? title.textContent;
      if (headerBack) headerBack.dataset.visible = "false";
      if (headerSearch) headerSearch.dataset.visible = "false";
      void load();
      closeButton?.focus();
      return;
    }
    drawer.querySelector<HTMLElement>("[data-door][data-open='true'] [data-door-close]")?.click();
    openers[0]?.focus();
  };

  for (const opener of openers) {
    opener.addEventListener("click", () => setOpen(!isOpen()), { signal });
  }
  closeButton?.addEventListener("click", () => setOpen(false), { signal });

  body.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const opener = target.closest<HTMLElement>("[data-door-open]");
      if (opener === null) return;
      const door = opener.dataset.doorOpen;
      const panel = body.querySelector<HTMLElement>(`[data-door="${door}"]`);
      if (title && panel) title.textContent = panel.dataset.doorTitle ?? title.textContent;
      if (headerBack) headerBack.dataset.visible = "true";
      if (headerSearch) headerSearch.dataset.visible = "true";
      if (headerSearchInput) headerSearchInput.value = "";
      body.querySelector<HTMLInputElement>(`[data-door="${door}"] [data-door-search]`)?.focus();
    },
    { signal },
  );
  headerBack?.addEventListener(
    "click",
    () => {
      body.querySelector<HTMLElement>("[data-door][data-open='true'] [data-door-close]")?.click();
      if (title) title.textContent = title.dataset.defaultTitle ?? title.textContent;
      if (headerBack) headerBack.dataset.visible = "false";
      if (headerSearch) headerSearch.dataset.visible = "false";
    },
    { signal },
  );
  headerSearchInput?.addEventListener(
    "input",
    () => {
      const panel = body.querySelector<HTMLElement>("[data-door][data-open='true']");
      const search = panel?.querySelector<HTMLInputElement>("[data-door-search]");
      if (search === null || search === undefined) return;
      search.value = headerSearchInput.value;
      search.dispatchEvent(new Event("input", { bubbles: true }));
    },
    { signal },
  );

  overlay.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      event.stopPropagation();
      setOpen(false);
    },
    { signal },
  );

  const observer = new MutationObserver(() => {
    if (overlay.hidden && isOpen()) setOpen(false);
  });
  observer.observe(overlay, { attributes: true, attributeFilter: ["hidden"] });

  return () => observer.disconnect();
});
