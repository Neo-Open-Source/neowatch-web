import { clearHistory, clearRecent, readHistory, readRecent, removeHistory, removeRecent, type RecentItem } from "./history";
import { proxiedImageUrl } from "../image-path";
import { mediaHref, type Site } from "./site";
import { searchSources, type SearchSource } from "./sources";
import { formatLabel, text } from "../text";
import type { SearchItem, SearchState } from "./types";

const stateMessages: Record<SearchState, string> = {
  initial: text.search.startTyping,
  loading: text.search.loading,
  empty: text.search.empty,
  error: text.search.error,
};

export interface OverlayRefs {
  overlay: HTMLElement;
  panel: HTMLElement;
  field: HTMLInputElement;
  results: HTMLElement;
  clear?: HTMLButtonElement | null;
  close?: HTMLButtonElement | null;
  resultTemplate?: HTMLTemplateElement | null;
  historyTemplate?: HTMLTemplateElement | null;
  recentTemplate?: HTMLTemplateElement | null;
  sourceTemplate?: HTMLTemplateElement | null;
  skeletonRowTemplate?: HTMLTemplateElement | null;
  site: Site;
  apiOrigin: string;
}

function imageUrl(url: string | null | undefined, refs: OverlayRefs): string | undefined {
  if (url === null || url === undefined || url === "") return undefined;
  const proxied = proxiedImageUrl(url, "card");
  if (proxied !== null) return proxied;
  return url.startsWith("/image/") && refs.apiOrigin !== "" ? `${refs.apiOrigin}${url}` : url;
}

export function collectRefs(): OverlayRefs | null {
  const overlay = document.querySelector<HTMLElement>("[data-search-overlay]");
  const panel = overlay?.querySelector<HTMLElement>("[data-search-panel]");
  const field = overlay?.querySelector<HTMLInputElement>("[data-search-input]");
  const results = overlay?.querySelector<HTMLElement>("[data-search-body]");
  if (!overlay || !panel || !field || !results) return null;
  return {
    overlay,
    panel,
    field,
    results,
    clear: overlay.querySelector<HTMLButtonElement>("[data-search-clear]"),
    close: overlay.querySelector<HTMLButtonElement>("[data-search-close]"),
    resultTemplate: overlay.querySelector<HTMLTemplateElement>("[data-search-result-template]"),
    historyTemplate: overlay.querySelector<HTMLTemplateElement>("[data-search-history-template]"),
    recentTemplate: overlay.querySelector<HTMLTemplateElement>("[data-search-recent-template]"),
    sourceTemplate: overlay.querySelector<HTMLTemplateElement>("[data-search-source-template]"),
    skeletonRowTemplate: overlay.querySelector<HTMLTemplateElement>("[data-search-skeleton-row-template]"),
    site: overlay?.dataset.site === "neoani" ? "neoani" : "neowatch",
    apiOrigin: overlay.dataset.apiOrigin ?? "",
  };
}

function clone<T extends HTMLElement>(template: HTMLTemplateElement | null | undefined): T | null {
  const node = template?.content.firstElementChild?.cloneNode(true);
  return node instanceof HTMLElement ? (node as T) : null;
}

export function stateNode(state: SearchState): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "mx-auto flex min-h-[280px] w-full max-w-4xl flex-col items-center justify-center gap-3 px-4 py-10 text-center text-muted";
  wrapper.setAttribute("role", "status");

  if (state === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "size-[22px] shrink-0 animate-spin rounded-full border-2 border-line border-t-accent";
    wrapper.appendChild(spinner);
  }

  const message = document.createElement("p");
  message.textContent = stateMessages[state];
  wrapper.appendChild(message);
  return wrapper;
}

function sectionHead(title: string, action?: { label: string; run: () => void }): HTMLElement {
  const head = document.createElement("div");
  head.className = "flex items-center justify-between gap-4 px-1";

  const heading = document.createElement("h3");
  heading.className = "text-ui font-semibold uppercase tracking-wide text-muted";
  heading.textContent = title;
  head.appendChild(heading);

  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "text-caption text-muted transition-colors hover:text-ink";
    button.textContent = action.label;
    button.addEventListener("click", action.run);
    head.appendChild(button);
  }
  return head;
}

function historySection(refs: OverlayRefs, items: string[], onPick: (value: string) => void): HTMLElement {
  const section = document.createElement("section");
  section.appendChild(
    sectionHead(text.search.history, {
      label: text.search.clearHistory,
      run: () => {
        clearHistory();
        renderInitial(refs, onPick);
      },
    }),
  );

  const list = document.createElement("ul");
  list.className = "mt-1 flex flex-col gap-1";
  for (const value of items) {
    const node = clone<HTMLElement>(refs.historyTemplate);
    if (!node) continue;
    node.querySelector("[data-history-text]")?.replaceChildren(value);
    node.querySelector("[data-history-open]")?.addEventListener("click", () => onPick(value));
    node.querySelector("[data-history-remove]")?.addEventListener("click", () => {
      removeHistory(value);
      renderInitial(refs, onPick);
    });
    list.appendChild(node);
  }
  section.appendChild(list);
  return section;
}

function recentSection(
  refs: OverlayRefs,
  items: RecentItem[],
  onPick: (value: string) => void,
): HTMLElement {
  const section = document.createElement("section");
  section.appendChild(
    sectionHead(text.search.recent, {
      label: text.search.clearHistory,
      run: () => {
        clearRecent();
        renderInitial(refs, onPick);
      },
    }),
  );

  const grid = document.createElement("div");
  grid.className = "mt-3 grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-4 px-1";
  for (const item of items) {
    const node = clone<HTMLElement>(refs.recentTemplate);
    if (!node) continue;
    const href = mediaHref(item.site, refs.site, item.key, item.titleEnglish, item.titleOriginal, item.title);
    const link = node.querySelector<HTMLAnchorElement>("[data-result-row]");
    if (link) link.href = href;
    Object.assign(node.dataset, {
      key: item.key,
      kind: item.kind,
      title: item.title,
      poster: item.poster ?? "",
      rating: item.rating ? String(item.rating) : "",
    });
    const titleLink = node.querySelector<HTMLAnchorElement>("[data-recent-title]");
    if (titleLink) {
      titleLink.href = href;
      titleLink.textContent = item.title;
    }
    const ratingNode = node.querySelector<HTMLElement>("[data-recent-rating]");
    if (ratingNode) {
      const rating = Number(item.rating ?? 0);
      if (rating > 0) {
        ratingNode.classList.remove("hidden");
        ratingNode.className =
          "inline-flex h-6 select-none items-center justify-center gap-1 rounded-md bg-rating px-2 text-ui leading-none font-bold text-on-rating shadow-chip";
        ratingNode.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="shrink-0"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7L5.8 20.9l1.6-7L2 9.2l7.1-.6z"/></svg>${rating.toFixed(1)}`;
      }
    }
    const image = node.querySelector("img");
    const src = imageUrl(item.poster, refs);
    const fallback = imageUrl(item.posterOriginal, refs);
    if (image && src) {
      image.src = src;
      if (fallback) image.dataset.fallback = fallback;
    } else image?.remove();
    node.querySelector("[data-recent-remove]")?.addEventListener("click", () => {
      removeRecent(item.key);
      node.remove();
      if (grid.childElementCount === 0) {
        section.remove();
        if (refs.results.querySelector("section") === null) renderInitial(refs, onPick);
      }
    });
    grid.appendChild(node);
  }
  section.appendChild(grid);
  return section;
}

export function renderState(refs: OverlayRefs, state: SearchState): void {
  refs.results.replaceChildren(stateNode(state));
  refs.results.scrollTop = 0;
}

export function renderInitial(refs: OverlayRefs, onPick: (value: string) => void): void {
  const history = readHistory();
  const recent = readRecent();
  if (history.length === 0 && recent.length === 0) {
    renderState(refs, "initial");
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 pb-4 pt-1";
  if (history.length > 0) wrapper.appendChild(historySection(refs, history, onPick));
  if (recent.length > 0) wrapper.appendChild(recentSection(refs, recent, onPick));
  refs.results.replaceChildren(wrapper);
  refs.results.scrollTop = 0;
}

export function resultRow(refs: OverlayRefs, item: SearchItem): HTMLAnchorElement | null {
  const row = clone<HTMLAnchorElement>(refs.resultTemplate);
  if (!row) return null;

  row.href = mediaHref(item.site, refs.site, item.key, item.titleEnglish, item.titleOriginal, item.title);
  const posterSrc = imageUrl(item.poster, refs);
  Object.assign(row.dataset, {
    key: item.key,
    kind: item.kind,
    title: item.title,
    english: item.titleEnglish ?? "",
    original: item.titleOriginal ?? "",
    site: item.site,
    ...(posterSrc ? { poster: posterSrc } : {}),
    posterOriginal: item.posterOriginal ?? "",
  });

  row.querySelector("[data-result-title]")?.replaceChildren(item.title);
  row.querySelector("[data-result-meta]")?.replaceChildren(
    [
      formatLabel(item.format, text.kinds[item.kind as keyof typeof text.kinds]),
      item.year,
    ]
      .filter(Boolean)
      .join(" "),
  );

  const image = row.querySelector("img");
  const src = imageUrl(item.poster, refs);
  const fallback = imageUrl(item.posterOriginal, refs);
  if (image && src) {
    image.src = src;
    if (fallback) image.dataset.fallback = fallback;
  } else image?.remove();
  return row;
}

function sourceSection(refs: OverlayRefs, source: SearchSource): HTMLElement | null {
  const section = clone<HTMLElement>(refs.sourceTemplate);
  if (!section) return null;
  section.dataset.source = source.id;
  if (!source.live) {
    section.setAttribute("aria-hidden", "true");
    const list = section.querySelector<HTMLElement>("[data-source-list]");
    for (let index = 0; index < 3; index += 1) {
      const row = clone<HTMLElement>(refs.skeletonRowTemplate);
      if (row) list?.appendChild(row);
    }
    section.querySelector("[data-source-more]")?.remove();
  }
  return section;
}

export function renderItems(refs: OverlayRefs, items: SearchItem[], append: boolean): void {
  if (!append) {
    refs.results.replaceChildren();
    refs.results.scrollTop = 0;
    if (items.length === 0) {
      renderState(refs, "empty");
      return;
    }
    const wrapper = document.createElement("div");
    wrapper.className = "mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pb-4 pt-1";
    const orderedSources = [...searchSources].sort((a, b) =>
      a.id === refs.site ? -1 : b.id === refs.site ? 1 : 0,
    );
    for (const source of orderedSources) {
      if (!items.some((item) => item.site === source.id)) continue;
      const section = sourceSection(refs, source);
      if (section) wrapper.appendChild(section);
    }
    refs.results.appendChild(wrapper);
  }

  for (const item of items) {
    let target = refs.results.querySelector<HTMLElement>(
      `[data-source="${item.site}"] [data-source-list]`,
    );
    if (!target) {
      const source = searchSources.find((s) => s.id === item.site);
      const wrapper = refs.results.firstElementChild;
      if (source && wrapper) {
        const section = sourceSection(refs, source);
        if (section) {
          wrapper.appendChild(section);
          target = section.querySelector<HTMLElement>("[data-source-list]");
        }
      }
    }
    if (!target) continue;
    const row = resultRow(refs, item);
    if (row) target.appendChild(row);
  }
}

export function syncSourceMore(
  refs: OverlayRefs,
  visible: boolean,
  remaining: number,
  loading: boolean,
): void {
  const button = refs.results.querySelector<HTMLButtonElement>("[data-source-more]");
  if (!button) return;
  button.hidden = !visible;
  button.disabled = loading;
  const label = loading
    ? text.search.loading
    : remaining > 0
      ? `${text.states.more} ${remaining}`
      : text.states.more;
  button.querySelector("[data-source-more-label]")?.replaceChildren(label);
}
