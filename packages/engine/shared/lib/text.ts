import { banner } from "./text/banner";
import { calendar } from "./text/calendar";
import { card } from "./text/card";
import { detail } from "./text/detail";
import { entry } from "./text/entry";
import { filters } from "./text/filters";
import { footer } from "./text/footer";
import { home } from "./text/home";
import { kinds } from "./text/kinds";
import { nav } from "./text/nav";
import { notFound } from "./text/notFound";
import { pages } from "./text/pages";
import { profile } from "./text/profile";
import { search } from "./text/search";
import { seo } from "./text/seo";
import { settings } from "./text/settings";
import { siteDescription } from "./text/site";
import { sites } from "./text/sites";
import { sorts } from "./text/sorts";
import { states } from "./text/states";
import { theme } from "./text/theme";
import { tos } from "./text/tos";
import { watch } from "./text/watch";

export { formatLabel, formatLabels } from "./text/formats";
export { statusLabel, statusLabels } from "./text/statuses";

export const text = {
  siteDescription,
  footer,
  seo,
  home,
  nav,
  notFound,
  sites,
  theme,
  kinds,
  states,
  banner,
  search,
  card,
  entry,
  filters,
  sorts,
  pages,
  tos,
  calendar,
  settings,
  profile,
  watch,
  detail,
} as const;

export type { EntryStatus } from "./entry-status";
