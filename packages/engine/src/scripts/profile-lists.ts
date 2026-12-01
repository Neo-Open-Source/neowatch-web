import { bindEach } from "../lib/client/bind";

bindEach<HTMLElement>("[data-profile-lists]", (root, signal) => {
  const groups = [...root.querySelectorAll<HTMLElement>("[data-list-filter]")];
  const rows = [...root.querySelectorAll<HTMLTableRowElement>("tr[data-kind]")];
  const sections = [...root.querySelectorAll<HTMLElement>("[data-list-group]")];
  if (groups.length === 0) return undefined;

  const state: Record<string, string> = { kind: "all", source: "all" };

  const apply = (): void => {
    for (const row of rows) {
      const kindOk = state.kind === "all" || row.dataset.kind === state.kind;
      const sourceOk = state.source === "all" || row.dataset.source === state.source;
      row.hidden = !(kindOk && sourceOk);
    }
    for (const section of sections) {
      const visible = [...section.querySelectorAll<HTMLTableRowElement>("tr[data-kind]")].filter(
        (row) => !row.hidden,
      ).length;
      section.hidden = visible === 0;
      const count = section.querySelector<HTMLElement>("[data-list-count]");
      if (count) count.textContent = String(visible);
    }
  };

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLButtonElement>("[data-list-filter] button");
      if (!button) return;
      const group = button.closest<HTMLElement>("[data-list-filter]");
      const key = group?.dataset.listFilter;
      if (!key) return;
      state[key] = button.dataset.value ?? "all";
      for (const sibling of group.querySelectorAll<HTMLButtonElement>("button")) {
        sibling.setAttribute("aria-pressed", String(sibling === button));
      }
      apply();
    },
    { signal },
  );

  apply();
});
