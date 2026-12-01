import { bindEach } from "../lib/client/bind";
import { scrollBehavior } from "../lib/client/scroll";

bindEach<HTMLElement>("[data-watch-view]", (root, signal) => {
  const episodeList = root.querySelector<HTMLElement>("[data-watch-episodes]");
  const prev = root.querySelector<HTMLButtonElement>("[data-watch-episode-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-watch-episode-next]");
  if (!episodeList) return undefined;

  const updateArrows = (): void => {
    const max = episodeList.scrollWidth - episodeList.clientWidth;
    if (prev) prev.hidden = max <= 4 || episodeList.scrollLeft <= 4;
    if (next) next.hidden = max <= 4 || episodeList.scrollLeft >= max - 4;
  };

  const scrollEpisodes = (direction: 1 | -1): void => {
    const card = episodeList.querySelector<HTMLElement>(":scope > li");
    const gap = Number.parseFloat(getComputedStyle(episodeList).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : 0;
    const pages = step > 0 ? Math.max(1, Math.floor(episodeList.clientWidth / step)) : 0;
    episodeList.scrollBy({
      left: step > 0 ? direction * pages * step : direction * Math.round(episodeList.clientWidth * 0.85),
      behavior: scrollBehavior(),
    });
  };

  const centerCurrent = (): void => {
    const current = episodeList.querySelector<HTMLElement>("[aria-current]");
    if (!current) return;
    const list = episodeList.getBoundingClientRect();
    const card = current.getBoundingClientRect();
    episodeList.scrollLeft += card.left - list.left - (list.width - card.width) / 2;
  };

  centerCurrent();
  updateArrows();
  prev?.addEventListener("click", () => scrollEpisodes(-1), { signal });
  next?.addEventListener("click", () => scrollEpisodes(1), { signal });
  episodeList.addEventListener("scroll", updateArrows, { signal, passive: true });
  window.addEventListener("resize", updateArrows, { signal });

  episodeList.addEventListener(
    "wheel",
    (event) => {
      if (!event.shiftKey || !event.altKey) return;
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (delta === 0) return;
      event.preventDefault();
      episodeList.scrollLeft += delta;
    },
    { signal, passive: false },
  );
});
