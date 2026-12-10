import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-filters]", (root) => {
  const panels = [...root.querySelectorAll<HTMLElement>("[data-filters-genres]")];
  if (panels.length === 0) return undefined;
  const close = (): void => {
    for (const panel of panels) panel.dataset.state = "closed";
  };
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-filters-open]")) {
    button.addEventListener("click", () => {
      const door = button.dataset.filtersOpen;
      close();
      const panel = panels.find((item) => item.dataset.filtersDoor === door);
      if (panel !== undefined) panel.dataset.state = "open";
    });
  }
  for (const panel of panels) {
    for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-filters-back]")) {
      button.addEventListener("click", close);
    }
    const search = panel.querySelector<HTMLInputElement>("[data-genres-search]");
    search?.addEventListener("input", () => {
      const query = search.value.trim().toLocaleLowerCase("ru");
      for (const row of panel.querySelectorAll<HTMLElement>("[data-genre-row]")) {
        row.hidden = !row.textContent?.toLocaleLowerCase("ru").includes(query);
      }
    });
    panel.querySelector<HTMLButtonElement>("[data-genres-clear]")?.addEventListener("click", () => {
      for (const box of panel.querySelectorAll<HTMLInputElement>("[data-genre-checkbox]")) {
        box.checked = false;
      }
    });
    panel.querySelector<HTMLButtonElement>("[data-genres-choose]")?.addEventListener("click", close);
  }
  return undefined;
});
