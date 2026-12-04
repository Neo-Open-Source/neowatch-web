import { bindEach, initBindings } from "../lib/client/bind";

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
  };

  const triggers = [...overlay.querySelectorAll<HTMLButtonElement>("[data-search-filters-open]")];

  for (const button of triggers) {
    button.addEventListener("click", () => setOpen(drawer.dataset.open !== "true"));
  }
  drawer
    .querySelector("[data-search-filters-close]")
    ?.addEventListener("click", () => setOpen(false));

  drawer.addEventListener("click", (event) => {
    const back = (event.target as HTMLElement | null)?.closest("[data-filters-back-drawer]");
    if (back === null) return;
    for (const panel of body.querySelectorAll<HTMLElement>("[data-filters-genres]")) {
      panel.dataset.state = "closed";
    }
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
