import { bindEach } from "../lib/client/bind";
import { lockScroll, unlockScroll } from "../lib/client/scroll-lock";

bindEach<HTMLElement>("[data-mobile-drawer]", (root, signal) => {
  const panel = root.querySelector<HTMLElement>("[data-drawer-panel]");
  const scrim = root.querySelector<HTMLElement>("[data-drawer-scrim]");
  const closeButton = root.querySelector<HTMLElement>("[data-drawer-close]");
  const toggles = [...document.querySelectorAll<HTMLButtonElement>("[data-mobile-menu-toggle]")];
  if (panel === null || scrim === null) return undefined;

  let lastTrigger: HTMLElement | null = null;

  const setOpen = (open: boolean, restoreFocus = false): void => {
    root.dataset.open = String(open);
    panel.inert = !open;
    if (open) {
      lockScroll();
      closeButton?.focus();
    } else {
      unlockScroll();
      if (restoreFocus) lastTrigger?.focus();
      lastTrigger = null;
    }
    for (const toggle of toggles) toggle.setAttribute("aria-expanded", String(open));
  };

  for (const toggle of toggles) {
    toggle.addEventListener("click", () => {
      lastTrigger = toggle;
      setOpen(root.dataset.open !== "true");
    }, { signal });
  }
  scrim.addEventListener("click", () => setOpen(false, true), { signal });
  closeButton?.addEventListener("click", () => setOpen(false, true), { signal });
  panel.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  }, { signal });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && root.dataset.open === "true") setOpen(false, true);
    },
    { signal },
  );

  return undefined;
});
