<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import type { CatalogFilterState, FilterParam } from "../../utils/catalog-query";
import Icon from "../Icon.vue";
import FilterCheckGroup from "./FilterCheckGroup.vue";
import FilterDoor from "./FilterDoor.vue";
import FilterRange from "./FilterRange.vue";
import FilterResetButton from "./FilterResetButton.vue";

const props = withDefaults(
  defineProps<{
    genres: string[];
    tags: string[];
    countries: string[];
    ageRatings: string[];
    formats: string[];
    statuses: string[];
    selected: CatalogFilterState;
    open: boolean;
    variant?: "catalog" | "search";
    showHeader?: boolean;
  }>(),
  { variant: "catalog", showHeader: true },
);

const emit = defineEmits<{
  close: [];
  toggle: [param: FilterParam, value: string];
  year: [from: string, to: string];
  reset: [];
  "reset-group": [param: FilterParam];
}>();

type View = "main" | FilterParam;

const view = ref<View>("main");

const openMain = (): void => {
  view.value = "main";
};

watch(
  () => props.open,
  (open) => {
    if (!open) openMain();
  },
);

const formatLabels: Record<string, string> = text.filters.formatKinds;
const statusLabels: Record<string, string> = {
  ongoing: text.detail.ongoing,
  released: text.detail.released,
};

const doors = computed(() =>
  [
    { param: "genre" as const, label: text.filters.genres, items: props.genres },
    { param: "tag" as const, label: text.filters.tags, items: props.tags },
    { param: "country" as const, label: text.filters.country, items: props.countries },
  ].filter((entry) => entry.items.length > 0),
);

const groups = computed(() =>
  [
    {
      param: "ageRating" as const,
      label: text.filters.age,
      options: props.ageRatings.map((value) => ({ value, label: value })),
    },
    {
      param: "format" as const,
      label: text.filters.kind,
      options: props.formats.map((value) => ({
        value,
        label: formatLabels[value.toLowerCase()] ?? value,
      })),
    },
    {
      param: "status" as const,
      label: text.filters.statusTitle,
      options: props.statuses
        .filter((value) => value !== "anons")
        .map((value) => ({ value, label: statusLabels[value] ?? value })),
    },
  ].filter((group) => group.options.length > 0),
);

const activeDoor = computed(() => doors.value.find((entry) => entry.param === view.value));

const listClass = computed(() =>
  props.variant === "catalog"
    ? "flex flex-1 flex-col gap-2.5 overflow-y-auto py-2.5 [scrollbar-width:none]"
    : "flex flex-1 flex-col divide-y divide-line overflow-y-auto [scrollbar-width:none]",
);

const groupClass = computed(() =>
  props.variant === "catalog" ? "rounded-lg bg-surface px-3" : "px-3",
);
</script>

<template>
  <form
    id="catalog-filters"
    class="relative flex min-h-0 flex-1 flex-col overflow-hidden"
    :class="
      variant === 'catalog'
        ? 'max-lg:pointer-events-none max-lg:fixed max-lg:inset-x-0 max-lg:top-auto max-lg:bottom-0 max-lg:z-overlay max-lg:max-h-[86dvh] max-lg:translate-y-full max-lg:rounded-t-lg max-lg:bg-elevated max-lg:opacity-0 max-lg:shadow-panel max-lg:transition-[translate,opacity] max-lg:duration-200 max-lg:ease-(--nw-ease) max-lg:pb-[var(--nw-safe-bottom)] max-lg:data-[open=true]:pointer-events-auto max-lg:data-[open=true]:translate-y-0 max-lg:data-[open=true]:opacity-100 desk:max-h-[calc(100dvh-6rem)] lg:sticky lg:top-16'
        : ''
    "
    :data-open="open"
    @keydown.esc="openMain"
  >
    <header
      v-if="showHeader"
      class="flex shrink-0 items-center gap-1 px-3 pt-2 pb-3"
      :class="variant === 'catalog' && 'lg:hidden'"
    >
      <button
        v-if="view !== 'main'"
        class="grid size-9 shrink-0 place-items-center rounded-sm text-ink transition-colors hover:bg-surface-hover"
        type="button"
        :aria-label="text.filters.back"
        @click="openMain"
      >
        <Icon name="alt-arrow-left-linear" :size="18" />
      </button>
      <span class="flex-1 truncate text-subtitle font-semibold text-ink">
        {{ activeDoor?.label ?? text.filters.filter }}
      </span>
      <button
        class="grid size-9 shrink-0 place-items-center text-ink transition-colors hover:text-muted focus-visible:outline-none"
        :class="variant === 'catalog' && 'lg:hidden'"
        type="button"
        :aria-label="text.search.close"
        @click="emit('close')"
      >
        <Icon name="close-bold" :size="18" />
      </button>
    </header>

    <div class="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <Transition name="door" mode="out-in">
        <div
          v-if="view === 'main'"
          key="main"
          class="flex min-h-0 flex-1 flex-col"
        >
          <div
            :class="listClass"
          >
            <div v-if="doors.length > 0" :class="groupClass">
              <button
                v-for="entry in doors"
                :key="entry.param"
                class="flex w-full items-center justify-between gap-3 px-2 py-3 text-ui font-medium text-ink transition-colors hover:text-accent-text focus-visible:text-accent-text"
                type="button"
                @click="view = entry.param"
              >
                <span>{{ entry.label }}</span>
                <span class="inline-flex items-center gap-1 text-caption text-faint">
                  {{ selected[entry.param].length > 0 ? selected[entry.param].length : text.filters.any }}
                  <Icon name="alt-arrow-right-linear" :size="15" />
                </span>
              </button>
            </div>

            <div :class="groupClass">
              <FilterRange
                :label="text.filters.year"
                :from="selected.yearFrom"
                :to="selected.yearTo"
                @change="(from, to) => emit('year', from, to)"
              />
            </div>

            <div v-for="group in groups" :key="group.param" :class="groupClass">
              <FilterCheckGroup
                :label="group.label"
                :options="group.options"
                :selected="selected[group.param]"
                @toggle="(value) => emit('toggle', group.param, value)"
              />
            </div>
          </div>

          <footer class="shrink-0" :class="variant === 'catalog' ? 'px-1 py-2.5' : ''">
            <FilterResetButton
              :class="variant === 'catalog' && 'rounded-lg'"
              @click="emit('reset')"
            />
          </footer>
        </div>

        <div
          v-else
          :key="view"
          class="flex min-h-0 flex-1 flex-col bg-elevated"
          :class="variant === 'catalog' && 'my-1 rounded-lg'"
        >
          <header
            v-if="variant === 'catalog'"
            class="hidden h-12 shrink-0 items-center gap-1 px-2 lg:flex"
          >
            <button
              class="grid size-9 shrink-0 place-items-center rounded-sm text-ink transition-colors hover:bg-surface-hover"
              type="button"
              :aria-label="text.filters.back"
              @click="openMain"
            >
              <Icon name="alt-arrow-left-linear" :size="18" />
            </button>
            <span class="flex-1 truncate text-subtitle font-semibold">{{ activeDoor?.label }}</span>
          </header>
          <FilterDoor
            :items="activeDoor?.items ?? []"
            :selected="activeDoor ? selected[activeDoor.param] : []"
            :flush="variant === 'search'"
            @toggle="(value) => activeDoor && emit('toggle', activeDoor.param, value)"
            @reset="activeDoor && emit('reset-group', activeDoor.param)"
          />
        </div>
      </Transition>
    </div>
  </form>
</template>
