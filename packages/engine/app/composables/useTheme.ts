import { useColorMode, usePreferredDark } from "@vueuse/core";

export type ThemeMode = "system" | "dark" | "light";

export function useTheme() {
  const colorMode = useColorMode({
    selector: "html",
    attribute: "data-theme",
    storageKey: "nw-theme",
    modes: { light: "light", dark: "dark" },
    initialValue: "auto",
    emitAuto: true,
  });
  const prefersDark = usePreferredDark();

  const mode = computed<ThemeMode>(() =>
    colorMode.value === "auto" ? "system" : colorMode.value,
  );

  const resolved = computed<"dark" | "light">(() =>
    mode.value === "system" ? (prefersDark.value ? "dark" : "light") : mode.value,
  );

  const setMode = (value: ThemeMode): void => {
    colorMode.value = value === "system" ? "auto" : value;
  };

  const cycle = (): void => {
    const next: Record<ThemeMode, ThemeMode> = { system: "dark", dark: "light", light: "system" };
    setMode(next[mode.value]);
  };

  return { mode, resolved, setMode, cycle };
}
