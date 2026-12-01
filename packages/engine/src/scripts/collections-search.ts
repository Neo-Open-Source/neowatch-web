import { bindEach } from "../lib/client/bind";

bindEach<HTMLInputElement>("[data-collections-search]", (field) => {
  const grid = document.querySelector<HTMLElement>("[data-collections-grid]");
  const empty = document.querySelector<HTMLElement>("[data-collections-empty]");
  if (grid === null) return undefined;

  const sync = (): void => {
    const query = field.value.trim().toLocaleLowerCase("ru");
    let visible = 0;
    for (const tile of grid.children) {
      const match = query === "" || (tile.textContent ?? "").toLocaleLowerCase("ru").includes(query);
      tile.classList.toggle("hidden", !match);
      if (match) visible += 1;
    }
    empty?.classList.toggle("hidden", visible > 0);
  };

  field.addEventListener("input", sync);
  const observer = new MutationObserver(sync);
  observer.observe(grid, { childList: true });
  sync();

  return () => observer.disconnect();
});
