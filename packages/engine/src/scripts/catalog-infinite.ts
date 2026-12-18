import { bindEach } from "../lib/client/bind";

const SKELETON_DELAY = 140;

function scrollRoot(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node !== null && node !== document.body) {
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

bindEach<HTMLElement>("[data-catalog-sentinel]", (sentinel, signal) => {
  const grid = document.querySelector<HTMLElement>("[data-catalog-grid]");
  const list = document.querySelector<HTMLElement>("[data-catalog-list]");
  if (grid === null) return undefined;
  const targets = [
    { node: grid, template: document.querySelector<HTMLTemplateElement>("[data-catalog-skeleton-grid]") },
    {
      node: list,
      template: document.querySelector<HTMLTemplateElement>("[data-catalog-skeleton-list]"),
    },
  ];

  let next = sentinel.dataset.page ?? "";
  let loading = false;
  let pending: ReturnType<typeof setTimeout> | undefined;
  const catalog = sentinel.closest<HTMLElement>("[data-catalog]");

  const append = (source: Document, selector: string, target: HTMLElement): void => {
    const found = source.querySelector<HTMLElement>(selector);
    if (found === null) return;
    for (const child of [...found.children]) target.appendChild(child);
  };

  const showSkeletons = (): void => {
    for (const { node, template } of targets) {
      if (node === null || template === null) continue;
      const fragment = template.content.cloneNode(true) as DocumentFragment;
      for (const child of fragment.children) child.setAttribute("data-loading", "");
      node.append(fragment);
    }
  };

  const clearSkeletons = (): void => {
    for (const { node } of targets) {
      for (const child of [...(node?.querySelectorAll("[data-loading]") ?? [])]) child.remove();
    }
  };

  const load = async (): Promise<void> => {
    if (loading || next === "") return;
    loading = true;
    grid.setAttribute("aria-busy", "true");
    pending = setTimeout(showSkeletons, SKELETON_DELAY);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("page", next);
      const response = await fetch(url.toString(), {
        signal,
        headers: { "x-catalog-fragment": "1" },
      });
      if (!response.ok) {
        observer.disconnect();
        return;
      }
      const source = new DOMParser().parseFromString(await response.text(), "text/html");
      clearSkeletons();
      append(source, "[data-catalog-grid]", grid);
      if (list !== null) append(source, "[data-catalog-list]", list);
      const found = source.querySelector<HTMLElement>("[data-catalog-sentinel]");
      next = found?.dataset.page ?? "";
      sentinel.dataset.page = next;
      if (next === "") observer.disconnect();
    } catch {
      observer.disconnect();
    } finally {
      if (pending !== undefined) clearTimeout(pending);
      clearSkeletons();
      grid.removeAttribute("aria-busy");
      loading = false;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void load();
    },
    { root: scrollRoot(sentinel), rootMargin: "800px" },
  );
  observer.observe(sentinel);
  catalog?.addEventListener(
    "catalog:filters-updated",
    () => {
      next = sentinel.dataset.page ?? "";
      observer.disconnect();
      if (next !== "") observer.observe(sentinel);
    },
    { signal },
  );
  return () => observer.disconnect();
});
