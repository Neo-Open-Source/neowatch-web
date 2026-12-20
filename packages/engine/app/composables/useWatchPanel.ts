import { useMediaQuery } from "@vueuse/core";

export function useWatchPanel() {
  const open = useState("watch-panel-open", () => true);
  const mobile = useMediaQuery("(max-width: 1023px)");

  const toggle = (): void => {
    open.value = !open.value;
  };

  const close = (): void => {
    open.value = false;
  };

  return { open, mobile, toggle, close };
}
