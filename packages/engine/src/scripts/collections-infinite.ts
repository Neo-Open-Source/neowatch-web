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

bindEach<HTMLElement>("[data-collections-sentinel]", (sentinel, signal) => {
  const grid = document.querySelector<HTMLElement>("[data-collections-grid]");
  if (grid === null) return undefined;
  const template = document.querySelector<HTMLTemplateElement>("[data-collections-skeleton]");

  let offset = sentinel.dataset.offset ?? "";
  let loading = false;
  let pending: ReturnType<typeof setTimeout> | undefined;

  const showSkeletons = (): void => {
    if (template === null) return;
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    for (const child of fragment.children) child.setAttribute("data-loading", "");
    grid.append(fragment);
  };

  const clearSkeletons = (): void => {
    for (const child of [...grid.querySelectorAll("[data-loading]")]) child.remove();
  };

  const load = async (): Promise<void> => {
    if (loading || offset === "") return;
    loading = true;
    grid.setAttribute("aria-busy", "true");
    pending = setTimeout(showSkeletons, SKELETON_DELAY);
    try {
      const response = await fetch(`/collections?offset=${encodeURIComponent(offset)}`, { signal });
      if (!response.ok) {
        observer.disconnect();
        return;
      }
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const tiles = [...(doc.querySelector("[data-collections-grid]")?.children ?? [])];
      clearSkeletons();
      for (const tile of tiles) grid.appendChild(tile);
      offset = doc.querySelector<HTMLElement>("[data-collections-sentinel]")?.dataset.offset ?? "";
      if (tiles.length === 0 || offset === "") observer.disconnect();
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
    { root: scrollRoot(sentinel), rootMargin: "600px" },
  );
  observer.observe(sentinel);
  return () => observer.disconnect();
});
