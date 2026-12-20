<script setup lang="ts">
import {
  getLocalTimeZone,
  parseDate,
  today,
  type DateValue,
} from "@internationalized/date";
import {
  DatePickerCalendar,
  DatePickerContent,
  DatePickerRoot,
  DatePickerTrigger,
} from "reka-ui";
import { dateLabel } from "../../../shared/lib/dates";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import DatePickerGrid from "./DatePickerGrid.vue";

const props = withDefaults(
  defineProps<{
    firstKey: string;
    lastKey: string;
    availableKeys: string[];
    hideClear?: boolean;
  }>(),
  { hideClear: false },
);

const selected = defineModel<string>({ required: true });
const open = ref(false);

const toDateValue = (key: string): DateValue | undefined => {
  if (key === "") return undefined;
  try {
    return parseDate(key);
  } catch {
    return undefined;
  }
};

const model = computed<DateValue | undefined>({
  get: () => toDateValue(selected.value),
  set: (value) => {
    selected.value = value ? value.toString() : "";
  },
});

const minValue = computed(() => toDateValue(props.firstKey));
const maxValue = computed(() => toDateValue(props.lastKey));

const available = computed<ReadonlySet<string> | undefined>(() =>
  props.availableKeys.length > 0 ? new Set(props.availableKeys) : undefined,
);

const isUnavailable = (date: DateValue): boolean =>
  available.value !== undefined && !available.value.has(date.toString());

const clear = (): void => {
  if (available.value !== undefined) return;
  model.value = undefined;
  open.value = false;
};

const goToday = (): void => {
  const value = today(getLocalTimeZone());
  if (available.value !== undefined && !available.value.has(value.toString())) return;
  model.value = value;
  open.value = false;
};
</script>

<template>
  <DatePickerRoot
    v-model="model"
    v-model:open="open"
    locale="ru-RU"
    :min-value="minValue"
    :max-value="maxValue"
    :is-date-unavailable="isUnavailable"
    :week-starts-on="1"
    fixed-weeks
    prevent-deselect
    close-on-select
    @update:model-value="open = false"
  >
    <div class="relative flex-1 desk:flex-none">
      <DatePickerTrigger as-child>
        <button
          class="flex h-8 w-full items-center gap-1.5 rounded-sm bg-surface px-2.5 text-ui font-medium text-ink transition-colors hover:bg-surface-hover aria-expanded:bg-surface-hover desk:w-[172px]"
          type="button"
          :aria-label="text.calendar.pickDate"
        >
          <Icon name="calendar-bold" :size="16" class="text-accent" />
          <span class="flex-1 text-start">{{ dateLabel(selected) }}</span>
          <Icon name="alt-arrow-down-bold" :size="13" class="text-faint" />
        </button>
      </DatePickerTrigger>
    </div>
    <DatePickerContent
      side="bottom"
      align="start"
      :side-offset="6"
      :collision-padding="8"
      class="z-overlay m-0 w-[288px] overflow-hidden rounded-sm bg-elevated p-3 outline-none data-[state=open]:animate-pop-in"
    >
      <DatePickerCalendar v-slot="{ date, grid }">
        <DatePickerGrid
          :date="date"
          :grid="grid"
          :show-clear="!hideClear"
          @today="goToday"
          @clear="clear"
        />
      </DatePickerCalendar>
    </DatePickerContent>
  </DatePickerRoot>
</template>
