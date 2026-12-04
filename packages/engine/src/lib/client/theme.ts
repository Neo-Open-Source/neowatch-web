import { readShared, removeShared, writeShared } from "./shared-state";

const KEY = "nw_theme";
const osLight = matchMedia("(prefers-color-scheme: light)");

const THEME_COLOR = { light: "#ebebeb", dark: "#2a2a2d" } as const;

export type ThemeMode = "system" | "light" | "dark";

function paint(doc: Document, resolved: "light" | "dark"): void {
  doc.documentElement.dataset.theme = resolved;
  const meta = doc.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[resolved]);
}

export function themeMode(): ThemeMode {
  const stored = readShared(KEY);
  if (stored === "light" || stored === "dark") return stored;
  return "system";
}

function resolvedTheme(): "light" | "dark" {
  const mode = themeMode();
  return mode === "system" ? (osLight.matches ? "light" : "dark") : mode;
}

export function applyTheme(): void {
  paint(document, resolvedTheme());
}

export function setThemeMode(mode: ThemeMode): void {
  if (mode === "system") removeShared(KEY);
  else writeShared(KEY, mode);
  applyTheme();
}

osLight.addEventListener("change", () => {
  if (themeMode() === "system") applyTheme();
});

document.addEventListener("astro:before-swap", (event) => {
  paint(event.newDocument, resolvedTheme());
});
document.addEventListener("astro:page-load", applyTheme);
