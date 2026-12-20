<script setup lang="ts">
import type { DateValue } from "@internationalized/date";
import {
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerGrid as DatePickerGridRoot,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerNext,
  DatePickerPrev,
} from "reka-ui";
import { months, weekdays } from "../../../shared/lib/dates";
import { datePicker } from "../../../shared/lib/text/datePicker";
import Icon from "../Icon.vue";

type MonthGrid = { value: DateValue; rows: DateValue[][] };

withDefaults(defineProps<{ date: DateValue; grid: MonthGrid[]; showClear?: boolean }>(), {
  showClear: true,
});

const emit = defineEmits<{ today: []; clear: [] }>();

const NAV =
  "grid size-7 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

const monthName = (date: DateValue): string => months[date.month - 1] ?? "";
const inView = (day: DateValue, view: DateValue): boolean =>
  day.month === view.month && day.year === view.year;
const prevYear = (value: DateValue): DateValue => value.subtract({ years: 1 });
const nextYear = (value: DateValue): DateValue => value.add({ years: 1 });
</script>

<template>
  <div>
    <DatePickerHeader as="div" class="flex items-center justify-between gap-2 pb-3">
      <DatePickerPrev as-child :prev-page="prevYear">
        <button :class="NAV" type="button" :aria-label="datePicker.prevYear">
          <Icon name="date-prev-year" :size="15" />
        </button>
      </DatePickerPrev>
      <DatePickerPrev as-child>
        <button :class="NAV" type="button" :aria-label="datePicker.prevMonth">
          <Icon name="date-prev" :size="15" />
        </button>
      </DatePickerPrev>
      <DatePickerHeading as="span" class="flex-1 text-center text-ui font-medium text-ink">
        {{ monthName(date) }} {{ date.year }}
      </DatePickerHeading>
      <DatePickerNext as-child>
        <button :class="NAV" type="button" :aria-label="datePicker.nextMonth">
          <Icon name="date-next" :size="15" />
        </button>
      </DatePickerNext>
      <DatePickerNext as-child :next-page="nextYear">
        <button :class="NAV" type="button" :aria-label="datePicker.nextYear">
          <Icon name="date-next-year" :size="15" />
        </button>
      </DatePickerNext>
    </DatePickerHeader>

    <DatePickerGridRoot
      v-for="month in grid"
      :key="month.value.toString()"
      as="div"
      class="w-full"
    >
      <DatePickerGridHead as="div" role="rowgroup" class="grid grid-cols-7 gap-0.5 pb-1">
        <DatePickerGridRow as="div" class="contents" role="row">
          <DatePickerHeadCell
            v-for="day in weekdays"
            :key="day"
            as="div"
            role="columnheader"
            class="grid h-7 place-items-center text-micro text-faint"
          >
            {{ day }}
          </DatePickerHeadCell>
        </DatePickerGridRow>
      </DatePickerGridHead>
      <DatePickerGridBody as="div" role="rowgroup" class="grid grid-cols-7 gap-0.5">
        <DatePickerGridRow
          v-for="week in month.rows"
          :key="week[0]?.toString() ?? ''"
          as="div"
          class="contents"
          role="row"
        >
          <DatePickerCell v-for="day in week" :key="day.toString()" :date="day" as="div">
            <template v-if="inView(day, month.value)">
              <DatePickerCellTrigger
                as="button"
                type="button"
                :day="day"
                :month="month.value"
                class="grid h-8 w-8 place-items-center rounded-sm text-caption text-ink transition-colors hover:bg-surface-hover data-[disabled]:cursor-not-allowed data-[disabled]:text-faint/40 data-[unavailable]:cursor-not-allowed data-[unavailable]:text-faint/40 data-[selected]:bg-accent-strong data-[selected]:font-semibold data-[selected]:text-on-accent"
              >
                {{ day.day }}
              </DatePickerCellTrigger>
            </template>
            <span v-else class="h-8 w-8" />
          </DatePickerCell>
        </DatePickerGridRow>
      </DatePickerGridBody>
    </DatePickerGridRoot>

    <div class="mt-2 flex items-center pt-2">
      <button
        v-if="showClear"
        class="rounded-sm px-1.5 py-1 text-caption text-faint transition-colors hover:text-ink"
        type="button"
        @click="emit('clear')"
      >
        {{ datePicker.clear }}
      </button>
      <button
        class="ml-auto rounded-sm px-1.5 py-1 text-caption text-muted transition-colors hover:text-ink"
        type="button"
        @click="emit('today')"
      >
        {{ datePicker.today }}
      </button>
    </div>
  </div>
</template>
