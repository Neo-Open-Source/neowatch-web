<script setup lang="ts">
import { isWeekend } from "../../../shared/lib/dates";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

interface Day {
  key: string;
  weekday: string;
  day: string;
  month?: string;
  today?: boolean;
  count?: number;
}

const props = defineProps<{ days?: Day[]; activeKey?: string }>();
const emit = defineEmits<{ select: [key: string] }>();

const strip = ref<HTMLElement | null>(null);

const scrollStrip = (direction: 1 | -1): void => {
  strip.value?.scrollBy({ left: direction * 240, behavior: "smooth" });
};

const isActive = (day: Day, index: number): boolean =>
  props.activeKey ? day.key === props.activeKey : index === 0;
</script>

<template>
  <div class="relative pb-1">
    <div
      ref="strip"
      class="flex gap-1 overflow-x-auto scroll-smooth px-8 pt-2 [scroll-padding-inline:2rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <template v-if="days">
        <template v-for="(day, index) in days" :key="day.key">
          <span
            v-if="day.month"
            class="flex min-w-[3.75rem] shrink-0 items-center justify-center text-caption font-semibold text-faint uppercase"
          >
            {{ day.month }}
          </span>
          <button
            class="relative flex h-[60px] min-w-[3.75rem] shrink-0 flex-col items-center justify-center rounded-[6px] bg-surface px-2 font-semibold text-ink transition-colors duration-150 hover:bg-surface-hover data-[active=true]:bg-surface-hover data-[active=true]:font-bold"
            :class="day.month && 'ml-2'"
            type="button"
            :data-active="isActive(day, index) ? 'true' : 'false'"
            :aria-current="day.today ? 'date' : undefined"
            :aria-pressed="isActive(day, index) ? 'true' : 'false'"
            @click="emit('select', day.key)"
          >
            <span
              v-if="(day.count ?? 0) > 0"
              class="absolute -top-1 -right-1 rounded-sm bg-rating/15 px-1.5 text-caption font-semibold text-rating select-none"
            >
              {{ day.count }}
            </span>
            <span
              class="text-caption leading-none"
              :class="isWeekend(day.weekday) ? 'text-accent-text' : 'text-faint'"
            >
              {{ day.weekday }}
            </span>
            <span class="mt-1 text-heading leading-none">{{ day.day }}</span>
            <span
              v-if="day.today"
              class="absolute bottom-1 size-1 rounded-full bg-accent"
              aria-hidden="true"
            />
          </button>
        </template>
      </template>
      <template v-else>
        <span
          v-for="index in 12"
          :key="index"
          class="h-[60px] w-[60px] shrink-0 animate-pulse rounded-[6px] bg-skeleton"
        />
      </template>
    </div>
    <button
      class="absolute top-1/2 left-0 z-10 grid h-10 w-[26px] -translate-y-1/2 place-items-center rounded-sm bg-elevated/90 text-ink transition-colors hover:bg-surface-hover"
      type="button"
      :aria-label="text.nav.prev"
      @click="scrollStrip(-1)"
    >
      <Icon name="alt-arrow-left-bold" :size="16" />
    </button>
    <button
      class="absolute top-1/2 right-0 z-10 grid h-10 w-[26px] -translate-y-1/2 place-items-center rounded-sm bg-elevated/90 text-ink transition-colors hover:bg-surface-hover"
      type="button"
      :aria-label="text.nav.next"
      @click="scrollStrip(1)"
    >
      <Icon name="alt-arrow-right-bold" :size="16" />
    </button>
  </div>
</template>
