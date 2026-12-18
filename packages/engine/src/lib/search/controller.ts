import { addHistory, addRecent, readHistory } from "./history";
import { lockScroll, unlockScroll } from "../client/scroll-lock";
import { collectRefs, renderInitial, renderItems, renderState, syncSourceMore } from "./render";
import { moveResultFocus, trapTab } from "./keyboard";
import {
  SEARCH_PAGE_SIZE,
  type SearchFilters,
  type SearchItem,
  type SearchResultPage,
} from "./types";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 220;
const PREVIEW_CHUNK = 4;
const EXPANDED_TARGET = 30;

export type SearchFn = (params: {
  q: string;
  page: number;
  filters: SearchFilters;
}) => Promise<SearchResultPage>;

export function createSearchOverlay(
  search: SearchFn,
  signal: AbortSignal,
): { open: () => void; setFilters: (filters: SearchFilters) => void } | null {
  const collected = collectRefs();
  if (!collected) return null;
  const refs = collected;

  let query = "";
  let historyIndex = -1;
  let filters: SearchFilters = {};
  let page = 1;
  let hasMore = false;
  let buffer: SearchItem[] = [];
  let shown = 0;
  let timer = 0;
  let requestId = 0;

  const isOpen = (): boolean => !refs.overlay.hidden;

  const resultRows = (): HTMLAnchorElement[] =>
    [...refs.results.querySelectorAll<HTMLAnchorElement>("[data-result-row]")];

  function resetResults(): void {
    page = 1;
    hasMore = false;
    buffer = [];
    shown = 0;
  }

  function syncMore(loading = false): void {
    syncSourceMore(refs, buffer.length > 0 || hasMore, buffer.length, loading);
  }

  function flush(count: number): void {
    const chunk = buffer.splice(0, count);
    if (chunk.length === 0) return;
    renderItems(refs, chunk, shown > 0);
    shown += chunk.length;
  }

  async function loadPage(target: number): Promise<boolean> {
    const current = ++requestId;
    let data: SearchResultPage;
    try {
      data = await search({ q: query, page: target, filters });
    } catch {
      if (current === requestId) {
        if (shown > 0) syncMore();
        else renderState(refs, "error");
      }
      return false;
    }
    if (current !== requestId) return false;

    page = data.page;
    hasMore = data.hasMore || data.items.length === SEARCH_PAGE_SIZE;
    buffer.push(...data.items);
    return true;
  }

  async function showMore(): Promise<void> {
    const need = Math.max(EXPANDED_TARGET - shown, PREVIEW_CHUNK);
    syncMore(true);
    while (buffer.length < need && hasMore) {
      if (!(await loadPage(page + 1))) return;
    }
    flush(need);
    syncMore();
  }

  async function runFirst(): Promise<void> {
    resetResults();
    renderState(refs, "loading");
    if (!(await loadPage(1))) return;
    if (buffer.length === 0) {
      renderItems(refs, [], false);
      syncMore();
      return;
    }
    flush(PREVIEW_CHUNK);
    syncMore();
  }

  function pickHistory(value: string): void {
    query = value;
    refs.field.value = value;
    if (refs.clear) refs.clear.hidden = false;
    void runFirst();
  }

  function schedule(): void {
    window.clearTimeout(timer);
    if (query.length < MIN_QUERY_LENGTH) {
      requestId += 1;
      resetResults();
      renderInitial(refs, pickHistory);
      return;
    }
    timer = window.setTimeout(() => void runFirst(), DEBOUNCE_MS);
  }

  function resetState(): void {
    refs.field.value = "";
    query = "";
    historyIndex = -1;
    resetResults();
    if (refs.clear) refs.clear.hidden = true;
    renderInitial(refs, pickHistory);
  }

  function open(): void {
    if (isOpen()) return;
    document.dispatchEvent(new Event("nw:close-menus"));
    resetState();
    refs.overlay.hidden = false;
    // iOS drops the keyboard when the scroll lock changes the document box, so
    // focus first, lock afterwards; the frame retry covers focus stolen during
    // the panel's entrance animation.
    const focus = (): void => {
      if (!isOpen()) return;
      refs.field.focus({ preventScroll: true });
    };
    focus();
    requestAnimationFrame(() => {
      focus();
      lockScroll();
    });
  }

  function close(): void {
    if (!isOpen()) return;
    window.clearTimeout(timer);
    requestId += 1;
    refs.overlay.hidden = true;
    unlockScroll();
  }

  function rememberOpening(row: HTMLAnchorElement): void {
    const { key, kind, title, english, original, site } = row.dataset;
    if (!key || !kind || !title) return;
    addHistory(query);
    addRecent({
      key,
      kind,
      title,
      titleEnglish: english ?? null,
      titleOriginal: original ?? null,
      poster: row.dataset.poster ?? null,
      posterOriginal: row.dataset.posterOriginal || undefined,
      site: site === "neowatch" ? "neowatch" : "neoani",
    });
  }

  function cycleHistory(direction: 1 | -1): boolean {
    const items = readHistory();
    if (items.length === 0) return false;
    if (direction === 1) {
      historyIndex = Math.min(historyIndex + 1, items.length - 1);
      const value = items[historyIndex];
      if (value !== undefined) pickHistory(value);
    } else {
      if (historyIndex <= 0) {
        if (historyIndex < 0) return false;
        historyIndex = -1;
        clearField();
        return true;
      }
      historyIndex -= 1;
      const value = items[historyIndex];
      if (value !== undefined) pickHistory(value);
    }
    return true;
  }

  function clearField(): void {
    refs.field.value = "";
    query = "";
    historyIndex = -1;
    if (refs.clear) refs.clear.hidden = true;
    window.clearTimeout(timer);
    requestId += 1;
    resetResults();
    renderInitial(refs, pickHistory);
    refs.field.focus();
  }

  function bindEvents(): void {
    refs.field.addEventListener(
      "input",
      () => {
        historyIndex = -1;
        query = refs.field.value.trim();
        if (refs.clear) refs.clear.hidden = query.length === 0;
        schedule();
      },
      { signal },
    );

    refs.field.addEventListener(
      "keydown",
      (event) => {
        // Plain Enter: opening happens only from a focused result row.
        if (event.key === "Enter") event.preventDefault();
        if (event.key === "ArrowRight" && refs.field.selectionStart === refs.field.value.length) {
          if (cycleHistory(1)) event.preventDefault();
        }
        if (event.key === "ArrowLeft" && refs.field.selectionStart === 0) {
          if (cycleHistory(-1)) event.preventDefault();
        }
      },
      { signal },
    );

    refs.clear?.addEventListener("click", clearField, { signal });
    refs.close?.addEventListener("click", close, { signal });

    refs.results.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest("[data-source-more]")) {
          void showMore();
          return;
        }
        const row = event.target.closest<HTMLAnchorElement>("[data-result-row]");
        if (row) rememberOpening(row);
      },
      { signal },
    );

    refs.results.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const row =
          event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>("[data-result-row]")
            : null;
        if (!row) return;
        const rows = resultRows();
        if (event.key === "ArrowUp" && rows[0] === row) {
          refs.field.focus();
          return;
        }
        moveResultFocus(rows, row, event.key === "ArrowDown" ? 1 : -1);
      },
      { signal },
    );

    refs.panel.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "ArrowDown" && document.activeElement === refs.field) {
          event.preventDefault();
          moveResultFocus(resultRows(), null, 1);
          return;
        }
        if (event.key === "Tab") {
          const drawer = refs.overlay.querySelector<HTMLElement>("[data-search-filters]");
          trapTab(event, drawer?.dataset.open === "true" ? refs.overlay : refs.panel);
        }
      },
      { signal },
    );

    document.addEventListener(
      "keydown",
      (event) => {
        // `code` instead of `key`: on a Russian layout Ctrl+K yields key "л".
        if ((event.metaKey || event.ctrlKey) && event.code === "KeyK" && !event.repeat) {
          event.preventDefault();
          if (isOpen()) close();
          else open();
          return;
        }
        if (event.key === "Escape" && isOpen()) {
          event.preventDefault();
          if (document.activeElement === refs.field) close();
          else refs.field.focus();
          return;
        }
        if (event.key !== "/" || isOpen()) return;
        const target = event.target;
        const editable =
          target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT");
        if (!editable) {
          event.preventDefault();
          open();
        }
      },
      { signal },
    );
  }

  renderInitial(refs, pickHistory);
  bindEvents();

  return {
    open,
    setFilters(next) {
      filters = next;
      if (query.length >= MIN_QUERY_LENGTH) void runFirst();
    },
  };
}
