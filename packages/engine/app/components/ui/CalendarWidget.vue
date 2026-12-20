<script setup lang="ts">
import type { EpisodeItem } from "../../../shared/data/types";
import { dateKey, groupByDay } from "../../../shared/lib/dates";
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import { text } from "../../../shared/lib/text";
import DayStrip from "./DayStrip.vue";
import SkeletonList from "./SkeletonList.vue";

const props = defineProps<{ episodes: EpisodeItem[] | null }>();

const today = dateKey(new Date());

// The API pads the window with yesterday for timezone coverage; the widget
// shows the local today and later.
const groups = computed(() => groupByDay(props.episodes).filter((day) => day.date >= today));
const strip = computed(() =>
  groups.value.map((day, index) => ({
    key: day.date,
    weekday: day.weekday,
    day: day.day,
    month: index === 0 || day.day === "1" ? day.month : undefined,
    count: day.items.length,
  })),
);
const active = ref(groups.value[0]?.date ?? "");

watch(groups, (value) => {
  if (!value.some((day) => day.date === active.value)) active.value = value[0]?.date ?? "";
});
const tomorrowDate = new Date();
tomorrowDate.setDate(tomorrowDate.getDate() + 1);
const tomorrow = dateKey(tomorrowDate);

const when = (episode: EpisodeItem): string | null => {
  if (episode.date === today) return null;
  if (episode.date === tomorrow) return text.calendar.tomorrow;
  return `${episode.weekday}, ${episode.day} ${episode.month.toLowerCase()}`;
};

const meta = (episode: EpisodeItem): string => {
  const day = when(episode);
  return day === null ? episode.label : `${day} · ${episode.label}`;
};
</script>

<template>
  <div class="flex flex-col">
    <template v-if="episodes && groups.length > 0">
      <div class="pb-2">
        <DayStrip
          :days="strip"
          :active-key="active"
          @select="(key) => (active = key)"
        />
      </div>
      <div
        class="max-h-[21rem] min-h-0 overflow-y-auto pr-1 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin]"
      >
        <ul v-for="day in groups" :key="day.date" v-show="day.date === active" class="flex flex-col">
          <li v-for="episode in day.items" :key="episode.key">
            <NuxtLink
              class="flex items-start gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-strong"
              :to="mediaUrl(episode.key, episode.title)"
            >
              <img
                v-if="episode.poster"
                class="h-[90px] w-16 shrink-0 rounded-sm object-cover"
                :src="imageSrc(episode.poster, 'thumb')"
                :data-fallback="imageSrc(episode.posterOriginal, 'full')"
                alt=""
                width="64"
                height="90"
                loading="lazy"
                decoding="async"
              />
              <span v-else class="h-[90px] w-16 shrink-0 rounded-sm bg-skeleton" />
              <span class="min-w-0 flex-1 pt-0.5">
                <span class="line-clamp-2 text-subtitle leading-[1.3] font-semibold text-ink">
                  {{ episode.title }}
                </span>
                <span class="mt-1.5 block truncate text-meta text-muted">
                  {{ meta(episode) }}
                  <span v-if="episode.finale" class="text-accent-text"> · {{ text.calendar.finale }}</span>
                </span>
              </span>
              <span class="ml-auto shrink-0 self-center text-caption font-semibold text-ink">
                {{ episode.time }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </template>
    <template v-else>
      <div class="pb-2"><DayStrip /></div>
      <div
        class="max-h-[19.5rem] min-h-0 overflow-y-auto pr-1 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin]"
      >
        <SkeletonList :count="4" />
      </div>
    </template>
  </div>
</template>
