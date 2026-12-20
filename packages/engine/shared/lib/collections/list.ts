import type { CollectionSummary } from "../../data/types";
import type { Api } from "../api";
import type { Site } from "../api/catalog/types";
import { safeApi } from "../api/safe";

const HOME_LIMIT = 6;

function toSummary(
  slug: string,
  title: string,
  size: number,
  covers: string[],
  coversOriginal: string[],
  likes: number,
  kind: CollectionSummary["kind"],
): CollectionSummary {
  return { slug, title: title.trim(), kind, total: size, covers, coversOriginal, likes };
}

export async function loadHomeCollections(
  api: Api,
  site: Site,
  kind: CollectionSummary["kind"],
): Promise<CollectionSummary[]> {
  if (site === "neowatch") {
    return (await safeApi(api.catalog.movieCollections(site), [])).map((item) =>
      toSummary(item.key, item.titles.ru, item.size, item.covers, item.covers, 0, kind),
    );
  }
  const items = await safeApi(
    api.catalog.collections(0, HOME_LIMIT, site).then((page) => page.items),
    [],
  );
  return items.map((item) =>
    toSummary(
      String(item.id),
      item.title,
      item.size,
      item.covers,
      item.coversOriginal ?? item.covers,
      item.likes,
      kind,
    ),
  );
}
