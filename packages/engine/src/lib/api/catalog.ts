import { createCollectionsApi } from "./catalog/collections";
import { createExternalApi } from "./catalog/external";
import { createFeedApi } from "./catalog/feed";
import { createMediaApi } from "./catalog/media";
import { createScheduleApi } from "./catalog/schedule";
import { createSearchApi } from "./catalog/search";
import type { ApiClient } from "./client";

export type {
  CatalogFilters,
  CatalogSearchPage,
  CollectionDetail,
  CollectionEntry,
  CollectionList,
  CollectionPage,
  CollectionSummary,
  FacetsWire,
  FeedItem,
  ListSort,
  MediaDetail,
  MovieCollectionWire,
  ScheduleItem,
  SimilarItem,
  Site,
} from "./catalog/types";
export { toPosterItem } from "./catalog/mappers";

export function createCatalogApi(client: ApiClient) {
  return {
    ...createScheduleApi(client),
    ...createCollectionsApi(client),
    ...createMediaApi(client),
    ...createExternalApi(client),
    ...createFeedApi(client),
    ...createSearchApi(client),
  };
}
