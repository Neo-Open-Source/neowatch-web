export type CatalogView = "grid" | "list";

export function useCatalogUi() {
  const panelOpen = useState("catalog-panel-open", () => false);
  const view = useState<CatalogView>("catalog-view", () => "grid");
  const ready = useState("catalog-view-ready", () => false);

  onMounted(() => {
    if (ready.value) return;
    ready.value = true;
    const stored = localStorage.getItem("nw-catalog-view");
    if (stored === "grid" || stored === "list") view.value = stored;
  });

  watch(view, (value) => {
    if (import.meta.client) localStorage.setItem("nw-catalog-view", value);
  });

  return { panelOpen, view };
}
