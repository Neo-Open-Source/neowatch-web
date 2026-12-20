<script setup lang="ts">
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import { text } from "../../shared/lib/text";
import { useSearch } from "../composables/useSearch";
import Icon from "./Icon.vue";
import SearchFilters from "./search/SearchFilters.vue";
import SearchHistory from "./search/SearchHistory.vue";
import SearchResults from "./search/SearchResults.vue";

defineProps<{ placeholder: string }>();

const open = defineModel<boolean>("open", { default: false });

const {
  query,
  filters,
  items,
  hasMore,
  state,
  history,
  recent,
  filtersOpen,
  facets,
  facetsPending,
  hasActiveFilters,
  run,
  refreshLocal,
  reset,
  toggleFilters,
  toggleFilter,
  setYear,
  resetFilters,
  resetGroup,
  openItem,
  openRecent,
  applyHistory,
  dropHistory,
  dropAllHistory,
  dropAllRecent,
  dropRecent,
} = useSearch();

const input = ref<HTMLInputElement | null>(null);
const root = ref<HTMLElement | null>(null);

watch(open, (value) => {
  if (!value) {
    reset();
    return;
  }
  historyIndex.value = -1;
  refreshLocal();
  nextTick(() => input.value?.focus());
});

const historyIndex = ref(-1);

const cycleHistory = (step: 1 | -1): boolean => {
  if (history.value.length === 0) return false;
  const next = historyIndex.value + step;
  if (next < -1 || next >= history.value.length) return false;
  historyIndex.value = next;
  query.value = next === -1 ? "" : (history.value[next] ?? "");
  return true;
};

const onFieldKeydown = (event: KeyboardEvent): void => {
  if (event.key === "Enter") event.preventDefault();
  const field = input.value;
  if (!field) return;
  if (
    event.key === "ArrowRight" &&
    field.selectionStart === field.value.length &&
    cycleHistory(1)
  ) {
    event.preventDefault();
  }
  if (event.key === "ArrowLeft" && field.selectionStart === 0 && cycleHistory(-1)) {
    event.preventDefault();
  }
};

const onEscape = (event: KeyboardEvent): void => {
  if (document.activeElement === input.value) return;
  event.preventDefault();
  input.value?.focus();
};

const resultRows = (): HTMLAnchorElement[] => [
  ...(root.value?.querySelectorAll<HTMLAnchorElement>("[data-result-row]") ?? []),
];

const moveFocus = (event: KeyboardEvent): void => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const rows = resultRows();
  if (event.key === "ArrowDown" && document.activeElement === input.value && rows.length > 0) {
    event.preventDefault();
    rows[0]?.focus();
    return;
  }
  const row = document.activeElement instanceof HTMLAnchorElement ? document.activeElement : null;
  if (!row || !rows.includes(row)) return;
  event.preventDefault();
  if (event.key === "ArrowUp" && rows[0] === row) {
    input.value?.focus();
    return;
  }
  const index = rows.indexOf(row);
  const next =
    event.key === "ArrowDown" ? Math.min(rows.length - 1, index + 1) : Math.max(0, index - 1);
  rows[next]?.focus();
};
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-overlay bg-bg data-[state=open]:animate-search-fade" />
      <DialogContent
        class="fixed inset-0 z-overlay flex flex-col overflow-hidden bg-elevated outline-none data-[state=open]:animate-search-panel max-desk:data-[state=open]:animate-none"
        @keydown="moveFocus"
      >
        <DialogTitle class="sr-only">{{ text.nav.search }}</DialogTitle>

        <section ref="root" class="flex min-h-0 flex-1 flex-col" :inert="filtersOpen">
          <div
            class="mx-auto flex w-full max-w-4xl shrink-0 items-center gap-2 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-3 desk:pt-6"
          >
            <div class="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md bg-field px-3">
              <Icon name="magnifier-linear" :size="19" class="text-muted" />
              <input
                ref="input"
                v-model="query"
                type="text"
                inputmode="search"
                name="q"
                class="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-ink placeholder:text-faint focus-visible:outline-none"
                :placeholder="placeholder"
                :aria-label="text.nav.search"
                autocomplete="off"
                spellcheck="false"
              />
              <button
                v-if="query !== ''"
                class="grid size-8 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink"
                type="button"
                :aria-label="text.search.clear"
                @click="query = ''"
              >
                <Icon name="close-circle-linear" :size="18" />
              </button>
              <button
                class="relative grid size-8 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink"
                type="button"
                :aria-label="text.filters.filter"
                :aria-expanded="filtersOpen"
                @click="toggleFilters"
              >
                <Icon name="tuning-2-linear" :size="18" />
                <span
                  v-if="hasActiveFilters"
                  class="absolute top-1 right-1 size-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
              </button>
            </div>
            <button
              class="grid size-8 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink"
              type="button"
              :aria-label="text.search.close"
              @click="open = false"
            >
              <Icon name="close-bold" :size="18" />
            </button>
          </div>

          <div
            class="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-line"
          >
            <SearchResults
              v-if="state !== 'initial'"
              :state="state"
              :items="items"
              :has-more="hasMore"
              @more="run(false)"
              @retry="run(true)"
              @open="
                (item) => {
                  openItem(item);
                  open = false;
                }
              "
            />
            <SearchHistory
              v-else
              :history="history"
              :recent="recent"
              @apply="applyHistory"
              @remove="dropHistory"
              @clear="dropAllHistory"
              @recent-remove="dropRecent"
              @recent-clear="dropAllRecent"
              @recent-open="
                (item) => {
                  openRecent(item);
                  open = false;
                }
              "
            />
          </div>
        </section>

        <SearchFilters
          :facets="facets"
          :pending="facetsPending"
          :selected="filters"
          :open="filtersOpen"
          @update:open="filtersOpen = $event"
          @toggle="toggleFilter"
          @year="setYear"
          @reset="resetFilters"
          @reset-group="resetGroup"
        />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
