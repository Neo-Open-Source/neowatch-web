<script setup lang="ts">
import {
  useEventListener,
  useIntersectionObserver,
  usePreferredReducedMotion,
  useScroll,
} from "@vueuse/core";
import { imageSrc } from "../../../shared/lib/image";
import { text } from "../../../shared/lib/text";
import type { EpisodeWindow } from "../../../shared/lib/watch/page";
import type { WatchEpisodeView } from "../../../shared/lib/watch/types";
import Icon from "../Icon.vue";
import WatchRailArrow from "./WatchRailArrow.vue";
import WatchSeasons from "./WatchSeasons.vue";

const props = defineProps<{
  episodes: WatchEpisodeView[];
  slug: string;
  season: number | null;
  seasons: number[];
  current?: number | null;
  total: number;
  next?: number | null;
}>();

const playingSeason = props.season;
const playingEpisode = props.current ?? null;

const items = ref<WatchEpisodeView[]>([...props.episodes]);
const season = ref<number | null>(props.season);
const seasonList = ref<number[]>([...props.seasons]);
const active = ref<number | null>(props.current ?? props.episodes[0]?.number ?? null);
const total = ref(props.total);
const cursor = ref<number | null>(props.next ?? null);
const seasonBusy = ref(false);
const loading = ref(false);
const failed = ref(false);
const alive = ref(true);

const listEl = ref<HTMLElement | null>(null);
const moreEl = ref<HTMLElement | null>(null);
const { arrivedState, measure } = useScroll(listEl);
const reducedMotion = usePreferredReducedMotion();

const canPrev = computed(() => !arrivedState.left);
const canNext = computed(() => !arrivedState.right);
const railReady = ref(false);

const episodeHref = (number: number): string => {
  const params = new URLSearchParams();
  if (season.value !== null) params.set("season", String(season.value));
  params.set("episode", String(number));
  return `/watch/${props.slug}?${params.toString()}#player`;
};

const seasonHref = (value: number): string => `/watch/${props.slug}?season=${value}#player`;

const centerCurrent = (): void => {
  const list = listEl.value;
  if (list === null) return;
  const current = list.querySelector<HTMLElement>("[aria-current]");
  if (current === null) return;
  const bounds = list.getBoundingClientRect();
  const item = current.getBoundingClientRect();
  list.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
};

const switchSeason = async (target: number): Promise<void> => {
  if (seasonBusy.value) return;
  const href = seasonHref(target);
  seasonBusy.value = true;
  try {
    const result = await $fetch<EpisodeWindow>("/api/watch/episodes", {
      query: { slug: props.slug, season: target },
    });
    if (!alive.value) return;
    items.value = result.episodes;
    season.value = result.season;
    seasonList.value = result.seasons;
    total.value = result.total;
    cursor.value = result.next;
    failed.value = false;
    active.value =
      result.season === playingSeason && playingEpisode !== null && playingEpisode > 0
        ? playingEpisode
        : null;
    history.replaceState(null, "", href);
    await nextTick();
    centerCurrent();
    measure();
  } catch {
    if (alive.value) window.location.href = href;
  } finally {
    seasonBusy.value = false;
  }
};

const loadMore = async (): Promise<void> => {
  const from = cursor.value;
  if (loading.value || failed.value || from === null) return;
  loading.value = true;
  try {
    const result = await $fetch<EpisodeWindow>("/api/watch/episodes", {
      query: {
        slug: props.slug,
        season: season.value ?? undefined,
        episodeFrom: from,
      },
    });
    if (!alive.value) return;
    items.value = [...items.value, ...result.episodes];
    cursor.value = result.next;
    await nextTick();
    measure();
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
};

useIntersectionObserver(
  moreEl,
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) void loadMore();
  },
  { root: listEl, rootMargin: "0px 320px" },
);

useEventListener(
  listEl,
  "wheel",
  (event: WheelEvent) => railWheel(listEl.value, event),
  { passive: false },
);

onMounted(() => {
  void nextTick(() => {
    centerCurrent();
    measure();
    railReady.value = true;
  });
});

onBeforeUnmount(() => {
  alive.value = false;
});

const card = "group block w-[220px] text-start";
const thumb =
  "relative grid aspect-video w-full place-items-center overflow-hidden rounded-poster bg-surface text-muted ring-1 ring-inset ring-transparent transition-[background-color,box-shadow] group-hover:bg-surface-hover group-focus-visible:ring-line-strong group-aria-[current=page]:ring-2 group-aria-[current=page]:ring-line-strong";
const label =
  "mt-2 block truncate text-ui text-muted transition-colors group-aria-[current=page]:font-semibold group-aria-[current=page]:text-accent-text";
</script>

<template>
  <section
    class="bg-bg px-4 py-5 sm:px-6"
    :aria-label="text.watch.episodes"
    :aria-busy="seasonBusy ? 'true' : undefined"
  >
    <div class="mb-3 flex items-center justify-between gap-x-3">
      <div class="flex min-w-0 items-baseline gap-2">
        <h2 class="text-heading font-bold text-ink">{{ text.watch.episodes }}</h2>
        <span class="text-meta text-muted">{{ total }}</span>
      </div>
      <WatchSeasons :slug="slug" :seasons="seasonList" :current="season" @select="switchSeason" />
    </div>
    <div class="group/carousel relative -mx-4 sm:-mx-6">
      <WatchRailArrow
        v-show="railReady && canPrev"
        side="prev"
        @click="scrollRail(listEl, -1, reducedMotion !== 'reduce')"
      />
      <ul
        ref="listEl"
        class="flex gap-3 overflow-x-auto px-4 py-1 sm:px-6 [scrollbar-width:none] [scroll-padding-inline:var(--nw-space-4)] [&::-webkit-scrollbar]:hidden"
        @load.capture="measure"
      >
        <li v-for="item in items" :key="item.number" class="shrink-0">
          <NuxtLink
            :class="[card, !item.available && 'pointer-events-none opacity-35']"
            :to="item.available ? episodeHref(item.number) : undefined"
            :tabindex="item.available ? undefined : -1"
            :aria-disabled="item.available ? undefined : 'true'"
            :aria-current="item.number === active ? 'page' : undefined"
            :aria-label="`${text.watch.episode} ${item.number}${item.available ? '' : `, ${text.watch.unavailable}`}`"
          >
            <span :class="thumb">
              <img
                v-if="item.image"
                class="size-full object-cover"
                :src="imageSrc(item.image, 'card')"
                :data-fallback="imageSrc(item.original, 'full')"
                alt=""
                width="320"
                height="180"
                loading="lazy"
                decoding="async"
              />
              <Icon
                v-else
                name="play-bold"
                :size="24"
                class="text-faint transition-colors group-hover:text-ink group-aria-[current=page]:text-accent-text"
              />
            </span>
            <span :class="label">{{ text.watch.episode }} {{ item.number }}</span>
          </NuxtLink>
        </li>
        <li v-if="cursor !== null" ref="moreEl" class="shrink-0 self-stretch" aria-hidden="true">
          <span class="block h-full w-px" />
        </li>
      </ul>
      <WatchRailArrow
        v-show="railReady && canNext"
        side="next"
        @click="scrollRail(listEl, 1, reducedMotion !== 'reduce')"
      />
    </div>
  </section>
</template>
