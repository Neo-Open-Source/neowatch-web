import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-collections-sentinel]", (sentinel, signal) => {
  const grid = document.querySelector<HTMLElement>("[data-collections-grid]");
  if (grid === null) return undefined;

  let offset = sentinel.dataset.offset ?? "";
  let loading = false;

  const load = async (): Promise<void> => {
    if (loading || offset === "") return;
    loading = true;
    try {
      const response = await fetch(`/collections?offset=${encodeURIComponent(offset)}`, { signal });
      if (!response.ok) {
        observer.disconnect();
        return;
      }
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const tiles = [...(doc.querySelector("[data-collections-grid]")?.children ?? [])];
      for (const tile of tiles) grid.appendChild(tile);
      offset = doc.querySelector<HTMLElement>("[data-collections-sentinel]")?.dataset.offset ?? "";
      if (tiles.length === 0 || offset === "") observer.disconnect();
    } catch {
      observer.disconnect();
    } finally {
      loading = false;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void load();
    },
    { rootMargin: "600px" },
  );
  observer.observe(sentinel);
  return () => observer.disconnect();
});
