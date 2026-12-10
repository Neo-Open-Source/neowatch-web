import { bindEach, initBindings } from "../lib/client/bind";
import "./filters-doors";

let pending: Promise<string> | null = null;

const loadFragment = (src: string): Promise<string> => {
  pending ??= fetch(src, { headers: { accept: "text/html" } })
    .then((response) => {
      if (!response.ok) throw new Error(`filters: ${response.status}`);
      return response.text();
    })
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const wrapper = doc.querySelector<HTMLElement>("[data-filters-fragment]");
      if (wrapper === null) throw new Error("filters: fragment missing");
      return wrapper.innerHTML;
    })
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });
  return pending;
};

bindEach<HTMLElement>("[data-search-overlay]", (overlay) => {
  const drawer = overlay.querySelector<HTMLElement>("[data-search-filters]");
  const body = drawer?.querySelector<HTMLElement>("[data-filters-body]");
  if (!drawer || !body) return undefined;

  const src = drawer.dataset.filtersSrc ?? "/search-filters";
  let state: "idle" | "loading" | "ready" = body.dataset.loaded === "true" ? "ready" : "idle";
  const titleNode = drawer.querySelector<HTMLElement>("[data-filters-title]");
  const backButton = drawer.querySelector<HTMLButtonElement>("[data-filters-back-drawer]");
  const defaultTitle = titleNode?.textContent ?? "";

  const setDoor = (label: string | null): void => {
    if (titleNode !== null) titleNode.textContent = label ?? defaultTitle;
    if (backButton !== null) backButton.dataset.visible = String(label !== null);
    drawer.dataset.door = label === null ? "" : "open";
  };

  const closeDoors = (): void => {
    for (const panel of body.querySelectorAll<HTMLElement>("[data-filters-genres]")) {
      panel.dataset.state = "closed";
    }
    setDoor(null);
  };

  const fail = (): void => {
    const template = overlay.querySelector<HTMLTemplateElement>("[data-filters-error-template]");
    if (template === null) return;
    body.replaceChildren(template.content.cloneNode(true));
    body.querySelector("[data-filters-retry]")?.addEventListener("click", () => {
      body.replaceChildren();
      body.dataset.loaded = "";
      state = "idle";
      void ensure();
    });
  };

  const ensure = async (): Promise<void> => {
    if (state !== "idle") return;
    state = "loading";
    try {
      body.innerHTML = await loadFragment(src);
      body.dataset.loaded = "true";
      state = "ready";
      initBindings(body);
    } catch {
      state = "idle";
      fail();
    }
  };

  const setOpen = (open: boolean): void => {
    drawer.dataset.open = String(open);
    overlay
      .querySelector<HTMLButtonElement>("[data-search-filters-open]")
      ?.setAttribute("aria-expanded", String(open));
    if (open) void ensure();
    else if (state === "ready") closeDoors();
  };

  const triggers = [...overlay.querySelectorAll<HTMLButtonElement>("[data-search-filters-open]")];

  for (const button of triggers) {
    button.addEventListener("click", () => setOpen(drawer.dataset.open !== "true"));
  }
  drawer
    .querySelector("[data-search-filters-close]")
    ?.addEventListener("click", () => setOpen(false));

  drawer.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null) return;
    if (target.closest("[data-filters-back-drawer]") !== null) {
      closeDoors();
      return;
    }
    if (target.closest("[data-filters-back], [data-genres-choose]") !== null) {
      setDoor(null);
      return;
    }
    const opener = target.closest<HTMLElement>("[data-filters-open]");
    if (opener !== null) setDoor(opener.dataset.doorLabel ?? null);
  });

  overlay.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || drawer.dataset.open !== "true") return;
    event.stopPropagation();
    setOpen(false);
  });

  const observer = new MutationObserver(() => {
    if (overlay.hidden && drawer.dataset.open === "true") setOpen(false);
  });
  observer.observe(overlay, { attributes: true, attributeFilter: ["hidden"] });

  return () => observer.disconnect();
});
