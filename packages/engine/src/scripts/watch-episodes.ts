import { bindEach } from "../lib/client/bind";
import { scrollBehavior } from "../lib/client/scroll";

const SECTION = "[data-watch-episodes-section]";

const setupSection = (section: HTMLElement, signal: AbortSignal): void => {
  const episodeList = section.querySelector<HTMLElement>(
    "[data-watch-episodes]",
  );
  const prev = section.querySelector<HTMLButtonElement>(
    "[data-watch-episode-prev]",
  );
  const next = section.querySelector<HTMLButtonElement>(
    "[data-watch-episode-next]",
  );
  if (!episodeList) return;

  const updateArrows = (): void => {
    const max = episodeList.scrollWidth - episodeList.clientWidth;
    if (prev) prev.hidden = max <= 4 || episodeList.scrollLeft <= 4;
    if (next) next.hidden = max <= 4 || episodeList.scrollLeft >= max - 4;
  };

  const scrollEpisodes = (direction: 1 | -1): void => {
    const card = episodeList.querySelector<HTMLElement>(":scope > li");
    const gap = Number.parseFloat(getComputedStyle(episodeList).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : 0;
    const pages =
      step > 0 ? Math.max(1, Math.floor(episodeList.clientWidth / step)) : 0;
    episodeList.scrollBy({
      left:
        step > 0
          ? direction * pages * step
          : direction * Math.round(episodeList.clientWidth * 0.85),
      behavior: scrollBehavior(),
    });
  };

  const centerCurrent = (): void => {
    const current = episodeList.querySelector<HTMLElement>("[aria-current]");
    if (!current) return;
    const list = episodeList.getBoundingClientRect();
    const card = current.getBoundingClientRect();
    episodeList.scrollLeft +=
      card.left - list.left - (list.width - card.width) / 2;
  };

  centerCurrent();
  updateArrows();
  prev?.addEventListener("click", () => scrollEpisodes(-1), { signal });
  next?.addEventListener("click", () => scrollEpisodes(1), { signal });
  episodeList.addEventListener("scroll", updateArrows, {
    signal,
    passive: true,
  });
  window.addEventListener("resize", updateArrows, { signal });

  episodeList.addEventListener(
    "wheel",
    (event) => {
      if (!event.shiftKey || !event.altKey) return;
      const delta =
        Math.abs(event.deltaY) > Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      if (delta === 0) return;
      event.preventDefault();
      episodeList.scrollLeft += delta;
    },
    { signal, passive: false },
  );

  const view = section.closest<HTMLElement>("[data-watch-view]");
  const playingSeason = Number(view?.dataset.watchPlayingSeason ?? "");
  const playingEpisode = Number(view?.dataset.watchPlayingEpisode ?? "");

  const switchSeason = async (anchor: HTMLAnchorElement): Promise<void> => {
    const href = anchor.href;
    section.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(href, {
        signal,
        headers: { "x-watch-episodes": "1" },
      });
      if (!response.ok) throw new Error(String(response.status));
      const source = new DOMParser().parseFromString(
        await response.text(),
        "text/html",
      );
      const replacement = source.querySelector<HTMLElement>(SECTION);
      if (replacement === null) throw new Error("no episodes section");
      for (const item of replacement.querySelectorAll<HTMLElement>(
        "[data-watch-episode][aria-current]",
      )) {
        item.removeAttribute("aria-current");
      }
      const switched = Number(
        replacement.querySelector<HTMLElement>(
          "[data-watch-season][aria-current=page]",
        )?.dataset.watchSeason ?? "",
      );
      if (switched === playingSeason && playingEpisode > 0) {
        replacement
          .querySelector<HTMLElement>(
            `[data-watch-episode="${playingEpisode}"]`,
          )
          ?.setAttribute("aria-current", "page");
      }
      section.replaceWith(replacement);
      history.replaceState(null, "", href);
      setupSection(replacement, signal);
    } catch {
      section.removeAttribute("aria-busy");
      if (!signal.aborted) window.location.href = href;
    }
  };

  section.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>(
        "[data-watch-season]",
      );
      if (anchor === null || anchor.getAttribute("aria-current") === "page")
        return;
      event.preventDefault();
      void switchSeason(anchor);
    },
    { signal },
  );

  const more = section.querySelector<HTMLElement>("[data-watch-episodes-more]");
  if (more === null) return;

  let cursor = more.dataset.next ?? "";
  let loading = false;
  let observer: IntersectionObserver | null = null;

  const load = async (): Promise<void> => {
    if (loading || cursor === "") return;
    loading = true;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("episodeFrom", cursor);
      const response = await fetch(url.toString(), {
        signal,
        headers: { "x-watch-episodes": "1" },
      });
      if (!response.ok) {
        observer?.disconnect();
        return;
      }
      const source = new DOMParser().parseFromString(
        await response.text(),
        "text/html",
      );
      const fragment = document.createDocumentFragment();
      for (const item of source.querySelectorAll<HTMLElement>(
        "[data-watch-episodes] > li",
      )) {
        if (!item.hasAttribute("data-watch-episodes-more"))
          fragment.append(item);
      }
      episodeList.insertBefore(fragment, more);
      cursor =
        source.querySelector<HTMLElement>("[data-watch-episodes-more]")?.dataset
          .next ?? "";
      if (cursor === "") {
        observer?.disconnect();
        more.remove();
      } else {
        more.dataset.next = cursor;
      }
      updateArrows();
    } catch {
      observer?.disconnect();
    } finally {
      loading = false;
    }
  };

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void load();
    },
    { root: episodeList, rootMargin: "0px 320px" },
  );
  observer.observe(more);
  signal.addEventListener("abort", () => observer?.disconnect());
};

bindEach<HTMLElement>(SECTION, (section, signal) => {
  setupSection(section, signal);
  return undefined;
});
