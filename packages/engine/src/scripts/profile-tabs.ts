import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-profile-view]", (root, signal) => {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-profile-tab]")];
  const panels = [...root.querySelectorAll<HTMLElement>("[data-profile-panel]")];
  if (tabs.length === 0) return undefined;

  const select = (tab: HTMLButtonElement): void => {
    for (const button of tabs) {
      button.setAttribute("aria-selected", String(button === tab));
      button.tabIndex = button === tab ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.profilePanel !== tab.dataset.profileTab;
    }
  };

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const tab = target.closest<HTMLButtonElement>("[data-profile-tab]");
      if (tab) select(tab);
    },
    { signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const current = target.closest<HTMLButtonElement>("[data-profile-tab]");
      if (!current) return;
      event.preventDefault();
      const index = tabs.indexOf(current);
      const delta = event.key === "ArrowRight" ? 1 : -1;
      let nextIndex = index;
      do {
        nextIndex = (nextIndex + delta + tabs.length) % tabs.length;
      } while (tabs[nextIndex]?.offsetParent === null && nextIndex !== index);
      const next = tabs[nextIndex];
      if (!next) return;
      select(next);
      next.focus();
    },
    { signal },
  );

  const initial = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") ?? tabs[0];
  if (initial) select(initial);
});
