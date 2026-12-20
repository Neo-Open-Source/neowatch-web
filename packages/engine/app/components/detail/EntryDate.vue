<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { dateKey, dateLabel, months, parseDateKey, weekdays } from "../../../shared/lib/dates";
import { text } from "../../../shared/lib/text";
import { detailExtra } from "../../../shared/lib/text/detail-extra";
import Icon from "../Icon.vue";

const props = defineProps<{
  id: string;
  label: string;
  min?: string | undefined;
  max?: string | undefined;
  available?: string[] | undefined;
  hideClear?: boolean | undefined;
}>();

const value = defineModel<string>({ default: "" });

const open = ref(false);
const initial = parseDateKey(value.value) ?? new Date();
const view = ref(new Date(initial.getFullYear(), initial.getMonth(), 1));

const navClass =
  "grid size-7 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

const labelText = computed(() => dateLabel(value.value));
const availableSet = computed(() =>
  props.available === undefined ? undefined : new Set(props.available),
);

const canPrev = computed(() => {
  const min = props.min;
  return (
    min === undefined ||
    dateKey(new Date(view.value.getFullYear(), view.value.getMonth(), 0)) >= min
  );
});
const canNext = computed(() => {
  const max = props.max;
  return (
    max === undefined ||
    dateKey(new Date(view.value.getFullYear(), view.value.getMonth() + 1, 1)) <= max
  );
});

interface Cell {
  key: string;
  day: number | null;
  blocked: boolean;
}

const cells = computed<Cell[]>(() => {
  const year = view.value.getFullYear();
  const month = view.value.getMonth();
  const startShift = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const min = props.min;
  const max = props.max;
  const available = availableSet.value;
  const ranged = min !== undefined && max !== undefined;
  const list: Cell[] = [];
  for (let index = 0; index < startShift; index += 1) {
    list.push({ key: `blank-start-${index}`, day: null, blocked: false });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = dateKey(new Date(year, month, day));
    const blocked =
      ranged &&
      ((min !== undefined && key < min) ||
        (max !== undefined && key > max) ||
        (available !== undefined && !available.has(key)));
    list.push({ key, day, blocked });
  }
  while (list.length < 42) {
    list.push({ key: `blank-end-${list.length}`, day: null, blocked: false });
  }
  return list;
});

const shift = (years: number, monthsDelta: number): void => {
  view.value = new Date(view.value.getFullYear() + years, view.value.getMonth() + monthsDelta, 1);
};

const pick = (key: string): void => {
  value.value = key;
  open.value = false;
};

const pickToday = (): void => {
  const now = new Date();
  view.value = new Date(now.getFullYear(), now.getMonth(), 1);
  pick(dateKey(now));
};
</script>

<template>
  <div>
    <label class="mb-1.5 block text-meta text-faint" :for="`${id}-trigger`">{{ label }}</label>
    <PopoverRoot v-model:open="open">
      <div class="relative" data-date-picker :data-date-id="id">
        <PopoverTrigger
          :id="`${id}-trigger`"
          class="flex h-10 w-full items-center gap-2 rounded-sm border border-line bg-field px-3 text-start text-ui text-ink outline-none transition-colors hover:border-line-strong aria-expanded:border-line-strong"
          type="button"
        >
          <Icon name="calendar-bold" :size="16" class="shrink-0 text-faint" />
          <span class="truncate">{{ labelText }}</span>
        </PopoverTrigger>
        <input :id="id" type="hidden" :value="value" data-date-value />

        <PopoverPortal>
          <PopoverContent
            align="start"
            :side-offset="4"
            class="z-menu w-[288px] rounded-md border border-line bg-panel p-3 shadow-panel outline-none"
            data-date-popup
          >
            <div class="flex items-center justify-between gap-2 pb-3">
              <button
                :class="navClass"
                type="button"
                :aria-label="detailExtra.previousYear"
                :disabled="!canPrev"
                @click="shift(-1, 0)"
              >
                <Icon name="date-prev-year" :size="16" />
              </button>
              <button
                :class="navClass"
                type="button"
                :aria-label="detailExtra.previousMonth"
                :disabled="!canPrev"
                @click="shift(0, -1)"
              >
                <Icon name="date-prev" :size="16" />
              </button>
              <span class="flex-1 text-center text-ui font-medium text-ink">
                {{ months[view.getMonth()] }} {{ view.getFullYear() }}
              </span>
              <button
                :class="navClass"
                type="button"
                :aria-label="detailExtra.nextMonth"
                :disabled="!canNext"
                @click="shift(0, 1)"
              >
                <Icon name="date-next" :size="16" />
              </button>
              <button
                :class="navClass"
                type="button"
                :aria-label="detailExtra.nextYear"
                :disabled="!canNext"
                @click="shift(1, 0)"
              >
                <Icon name="date-next-year" :size="16" />
              </button>
            </div>

            <div class="grid grid-cols-7 gap-0.5 pb-1">
              <span
                v-for="day in weekdays"
                :key="day"
                class="grid h-7 place-items-center text-micro text-faint"
              >
                {{ day }}
              </span>
            </div>

            <div class="grid grid-cols-7 gap-0.5">
              <template v-for="cell in cells" :key="cell.key">
                <span v-if="cell.day === null" class="h-8 w-8" />
                <button
                  v-else
                  class="grid h-8 w-8 place-items-center rounded-sm text-caption transition-colors"
                  :class="
                    cell.blocked
                      ? 'text-faint/40 cursor-not-allowed'
                      : cell.key === value
                        ? 'bg-accent-strong text-on-accent font-semibold'
                        : 'text-ink hover:bg-surface-hover'
                  "
                  type="button"
                  :disabled="cell.blocked"
                  @click="pick(cell.key)"
                >
                  {{ cell.day }}
                </button>
              </template>
            </div>

            <div class="mt-2 flex items-center pt-2">
              <button
                v-if="!hideClear"
                class="rounded-sm px-1.5 py-1 text-caption text-faint transition-colors hover:text-ink"
                type="button"
                @click="pick('')"
              >
                {{ text.search.clear }}
              </button>
              <button
                class="ml-auto rounded-sm px-1.5 py-1 text-caption text-muted transition-colors hover:text-ink"
                type="button"
                @click="pickToday"
              >
                {{ text.home.today }}
              </button>
            </div>
          </PopoverContent>
        </PopoverPortal>
      </div>
    </PopoverRoot>
  </div>
</template>
