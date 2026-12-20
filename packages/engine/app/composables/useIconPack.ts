export type IconPack = "mingcute" | "solar";

export function useIconPack() {
  const configured = useAppConfig().iconPack;
  return computed<IconPack>(() => (configured === "solar" ? "solar" : "mingcute"));
}
