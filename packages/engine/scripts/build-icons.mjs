import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const iconsDir = join(root, "app", "assets", "icons");
const require = createRequire(import.meta.url);
const collection = JSON.parse(
  await readFile(require.resolve("@iconify-json/mingcute/icons.json"), "utf8"),
);

const map = {
  "add-bold": "add-line",
  "align-left-bold": "align-left-line",
  "alt-arrow-down-bold": "down-line",
  "alt-arrow-down-linear": "down-line",
  "alt-arrow-left-bold": "left-line",
  "alt-arrow-left-linear": "left-line",
  "alt-arrow-right-bold": "right-line",
  "alt-arrow-right-linear": "right-line",
  "alt-arrow-up-bold": "up-line",
  "alt-arrow-up-linear": "up-line",
  "arrow-left-linear": "arrow-left-line",
  "bell-bold": "notification-line",
  "book-bold": "book-2-line",
  "bookmark-bold": "bookmark-line",
  "bookmark-square-bold": "bookmark-fill",
  "calendar-bold": "calendar-fill",
  "chat-round-dots-bold": "message-1-line",
  "check-bold": "check-line",
  "clock-circle-bold": "time-line",
  "close-bold": "close-line",
  "close-circle-linear": "close-circle-line",
  "code-bold": "code-line",
  "contrast-bold": "brightness-line",
  "date-next-year": "arrow-right-line",
  "date-next": "right-line",
  "date-prev-year": "arrow-left-line",
  "date-prev": "left-line",
  "dots-vertical-bold": "more-2-line",
  "double-alt-arrow-up-linear": "arrow-up-line",
  "file-text-bold": "document-line",
  "fire-bold": "fire-fill",
  "git-branch-bold": "git-branch-line",
  "grid-2x2-bold": "grid-2-line",
  "heart-bold": "heart-fill",
  "home-bold": "home-4-fill",
  "info-circle-bold": "information-line",
  "layers-bold": "layers-line",
  "list-bold": "list-check-line",
  "log-out": "exit-line",
  "magnifier-linear": "search-line",
  "magnifier-minus": "zoom-out-line",
  "magnifier-plus": "zoom-in-line",
  "minus-bold": "minimize-line",
  "monitor-bold": "computer-line",
  "moon-bold": "moon-fill",
  "pen-bold": "edit-2-line",
  "plane-bold": "send-line",
  "play-bold": "play-fill",
  "refresh-bold": "refresh-2-line",
  "settings-bold": "settings-1-fill",
  "shield-bold": "shield-line",
  "snowflake-linear": "snowflake-line",
  "sort-bold": "sort-descending-line",
  "star-bold": "star-fill",
  "sun-bold": "sun-fill",
  "trash-bin-trash-bold": "delete-2-line",
  "tuning-2-linear": "settings-horizontal-line",
  "user-bold": "user-3-fill",
  "user-circle-bold": "user-4-line",
  "widget-bold": "compass-fill",
};

const resolveIcon = (name) => {
  const icon = collection.icons[name];
  if (icon) return { ...icon };
  const alias = collection.aliases?.[name];
  const parent = alias?.parent ? collection.icons[alias.parent] : undefined;
  if (!alias || !parent) return null;
  return {
    width: parent.width,
    height: parent.height,
    body: alias.transform ? parent.body : parent.body,
  };
};

const dir = join(iconsDir, "mingcute");
await mkdir(dir, { recursive: true });
for (const file of await readdir(dir)) {
  if (file.endsWith(".svg")) await rm(join(dir, file));
}

const missing = [];
let written = 0;
for (const [key, mingcuteName] of Object.entries(map)) {
  const icon = resolveIcon(mingcuteName);
  if (!icon) {
    missing.push(`${key} -> ${mingcuteName}`);
    continue;
  }
  const width = icon.width ?? collection.width ?? 24;
  const height = icon.height ?? collection.height ?? 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="currentColor">${icon.body}</svg>\n`;
  await writeFile(join(dir, `${key}.svg`), svg);
  written++;
}
console.log(`mingcute: ${written}/${Object.keys(map).length} written`);
if (missing.length > 0) console.log(`missing:\n${missing.join("\n")}`);
