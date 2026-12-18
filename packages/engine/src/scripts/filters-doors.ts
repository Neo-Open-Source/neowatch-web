import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-filters]", (root) => {
  const panels = [...root.querySelectorAll<HTMLElement>("[data-filters-genres]")];
  if (panels.length === 0) return undefined;
  const main = root.querySelector<HTMLElement>("[data-filters-main]");
  const close = (): void => {
    for (const panel of panels) panel.dataset.state = "closed";
    if (main !== null) main.hidden = false;
  };
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-filters-open]")) {
    button.addEventListener("click", () => {
      const door = button.dataset.filtersOpen;
      close();
      const panel = panels.find((item) => item.dataset.filtersDoor === door);
      if (panel !== undefined) {
        panel.dataset.state = "open";
        if (main !== null) main.hidden = true;
      }
    });
  }
  for (const panel of panels) {
    for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-filters-back]")) {
      button.addEventListener("click", close);
    }
    panel.querySelector<HTMLButtonElement>("[data-genres-clear]")?.addEventListener("click", () => {
      for (const box of panel.querySelectorAll<HTMLInputElement>("[data-genre-checkbox]")) {
        box.checked = false;
      }
      root.dispatchEvent(new Event("filters-clear"));
    });
  }
  return undefined;
});
