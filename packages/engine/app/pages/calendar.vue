<script setup lang="ts">
import type { EpisodeItem } from "../../shared/data/types";
import { dateKey, groupByDay, parseDateKey } from "../../shared/lib/dates";
import { text } from "../../shared/lib/text";
import CalendarDatePicker from "../components/calendar/CalendarDatePicker.vue";
import CalendarSkeleton from "../components/calendar/CalendarSkeleton.vue";
import EpisodeCard from "../components/calendar/EpisodeCard.vue";
import DayStrip from "../components/ui/DayStrip.vue";

interface CalendarResponse {
  episodes: EpisodeItem[];
}

const site = useSite();

const { data } = await useFetch<CalendarResponse>("/api/calendar", {
  query: { site: site.apiSite },
  key: `calendar-${site.id}`,
});

const episodes = computed<EpisodeItem[] | null>(() => {
  const items = data.value?.episodes ?? [];
  return items.length > 0 ? items : null;
});

const groups = computed(() => groupByDay(episodes.value));
const byKey = computed(() => new Map(groups.value.map((day) => [day.date, day])));

const todayKey = useState("calendar-today", () => dateKey(new Date()));
const today = parseDateKey(todayKey.value) ?? new Date();

const weekdayFmt = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const monthFmt = new Intl.DateTimeFormat("ru-RU", { month: "short" });
const capital = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

const allDays = computed(() =>
  Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index);
    const key = dateKey(date);
    return {
      key,
      weekday: capital(weekdayFmt.format(date).replace(".", "")),
      day: String(date.getDate()),
      count: byKey.value.get(key)?.items.length ?? 0,
      date,
    };
  }),
);

const days = computed(() =>
  allDays.value
    .filter((day) => day.count > 0)
    .map((day, index) => ({
      key: day.key,
      weekday: day.weekday,
      day: day.day,
      month:
        index === 0 || day.date.getDate() === 1
          ? capital(monthFmt.format(day.date).replace(".", ""))
          : undefined,
      count: day.count,
    })),
);

const firstKey = computed(() => days.value[0]?.key ?? todayKey.value);
const lastKey = computed(() => days.value[days.value.length - 1]?.key ?? firstKey.value);

const activeKey = ref(todayKey.value);

watch(
  days,
  (value) => {
    if (value.some((day) => day.key === activeKey.value)) return;
    activeKey.value = value.find((day) => day.key === todayKey.value)?.key ?? value[0]?.key ?? todayKey.value;
  },
  { immediate: true },
);

const hasActiveList = computed(() => byKey.value.has(activeKey.value));
const emptyVisible = computed(
  () => episodes.value !== null && days.value.length > 0 && !hasActiveList.value,
);

const stripHost = ref<HTMLElement | null>(null);

watch(
  activeKey,
  async () => {
    await nextTick();
    stripHost.value
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  },
  { immediate: true, flush: "post" },
);

useHead({ title: text.pages.calendar });
</script>

<template>
  <div class="pb-6 desk:py-3">
    <section class="bg-bg desk:overflow-hidden desk:rounded-md desk:bg-elevated">
      <div
        class="relative flex flex-col gap-2 pt-1 desk:h-11 desk:flex-row desk:items-center desk:justify-center desk:gap-0 desk:pt-0"
      >
        <h1
          class="max-desk:sr-only desk:absolute desk:left-1/2 desk:-translate-x-1/2 desk:px-0 desk:text-heading"
        >
          {{ text.nav.calendar }}
        </h1>
        <div
          class="flex items-center gap-2 px-4 pb-1 desk:absolute desk:top-1/2 desk:right-4 desk:pb-0 desk:-translate-y-1/2 desk:px-0"
        >
          <CalendarDatePicker
            v-model="activeKey"
            :first-key="firstKey"
            :last-key="lastKey"
            :available-keys="days.map((day) => day.key)"
            hide-clear
          />
        </div>
      </div>

      <div class="px-0 pb-4 desk:px-4" data-calendar :data-today="todayKey">
        <div ref="stripHost">
          <DayStrip
            :days="episodes ? days : undefined"
            :active-key="activeKey"
            @select="activeKey = $event"
          />
        </div>

        <template v-if="episodes">
          <template v-if="days.length > 0">
            <ul
              v-for="day in days"
              :key="day.key"
              class="mt-4 grid grid-cols-4 gap-x-2 gap-y-4 border-t border-line px-4 pt-3 data-[active=false]:hidden desk:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] desk:gap-x-3 desk:gap-y-5 desk:px-0"
              :data-calendar-list="day.key"
              :data-active="day.key === activeKey ? 'true' : 'false'"
            >
              <EpisodeCard
                v-for="episode in byKey.get(day.key)?.items ?? []"
                :key="episode.key"
                :episode="episode"
              />
            </ul>
          </template>
          <p
            v-else
            class="mt-4 border-t border-line px-4 pt-6 text-center text-ui text-muted desk:px-0"
          >
            {{ text.calendar.nothing }}
          </p>
        </template>
        <CalendarSkeleton v-else />

        <p
          class="mt-4 border-t border-line px-4 pt-6 text-center text-ui text-muted desk:px-0"
          data-calendar-empty
          v-show="emptyVisible"
        >
          {{ text.calendar.emptyDay }}
        </p>
      </div>
    </section>
  </div>
</template>
