import { bindEach } from "../lib/client/bind";
import { lockScroll, unlockScroll } from "../lib/client/scroll-lock";
import { writeShared } from "../lib/client/shared-state";
import { text } from "../lib/text";

const STORAGE_KEY = "nw_watch_panel";
const PANEL_IN = "animate-search-panel";
const PANEL_OUT = "animate-search-panel-out";
const SHEET_IN = "animate-sheet-in";
const SHEET_OUT = "animate-sheet-out";
const DURATION = 160;

bindEach<HTMLElement>("[data-watch-view]", (root, signal) => {
  const body = root.querySelector<HTMLElement>("[data-watch-body]");
  const sidebar = root.querySelector<HTMLElement>("[data-watch-sidebar]");
  const toggles = [...root.querySelectorAll<HTMLButtonElement>("[data-watch-panel-toggle]")];
  const scrim = root.querySelector<HTMLElement>("[data-watch-scrim]");
  const close = root.querySelector<HTMLButtonElement>("[data-watch-close]");
  if (!body || !sidebar || toggles.length === 0) return undefined;

  let timer = 0;
  let closing = false;
  let locked = false;

  const isMobile = (): boolean => window.innerWidth < 1024;

  const syncToggle = (shown: boolean): void => {
    document.documentElement.dataset.watchPanel = shown ? "shown" : "hidden";
    for (const button of toggles) {
      button.dataset.panel = shown ? "shown" : "hidden";
      button.setAttribute("aria-pressed", String(shown));
      button.setAttribute("aria-label", shown ? text.watch.hidePanel : text.watch.showPanel);
      button.title = shown ? text.watch.hidePanel : text.watch.showPanel;
    }
    if (shown) {
      sidebar.removeAttribute("aria-hidden");
      sidebar.inert = false;
    } else {
      sidebar.setAttribute("aria-hidden", "true");
      sidebar.inert = true;
    }
  };

  const show = (persist: boolean): void => {
    window.clearTimeout(timer);
    closing = false;
    body.dataset.panel = "shown";
    const mobile = isMobile();
    const [inClass, outClass] = mobile ? [SHEET_IN, SHEET_OUT] : [PANEL_IN, PANEL_OUT];
    sidebar.hidden = false;
    sidebar.classList.remove(outClass);
    syncToggle(true);
    sidebar.getBoundingClientRect();
    sidebar.classList.add(inClass);
    if (mobile && !locked) {
      lockScroll();
      locked = true;
    }
    timer = window.setTimeout(() => sidebar.classList.remove(inClass), DURATION);
    if (persist && !mobile) writeShared(STORAGE_KEY, "shown");
  };

  const hide = (persist: boolean): void => {
    window.clearTimeout(timer);
    closing = true;
    const [inClass, outClass] = isMobile() ? [SHEET_IN, SHEET_OUT] : [PANEL_IN, PANEL_OUT];
    sidebar.classList.remove(inClass);
    sidebar.classList.add(outClass);
    body.dataset.panel = "hidden";
    syncToggle(false);
    if (locked) {
      unlockScroll();
      locked = false;
    }
    timer = window.setTimeout(() => {
      sidebar.hidden = true;
      sidebar.classList.remove(outClass);
      closing = false;
    }, DURATION);
    if (persist && !isMobile()) writeShared(STORAGE_KEY, "hidden");
  };

  if (isMobile() || document.documentElement.dataset.watchPanel === "hidden") {
    sidebar.hidden = true;
    body.dataset.panel = "hidden";
    syncToggle(false);
  } else {
    body.dataset.panel = "shown";
    syncToggle(true);
  }

  scrim?.addEventListener("click", () => hide(true), { signal });
  close?.addEventListener("click", () => hide(true), { signal });

  window.addEventListener(
    "resize",
    () => {
      if (!isMobile() && locked) {
        unlockScroll();
        locked = false;
      }
    },
    { signal },
  );

  for (const button of toggles) {
    button.addEventListener(
      "click",
      () => {
        if (closing || sidebar.hidden) show(true);
        else hide(true);
      },
      { signal },
    );
  }
});
