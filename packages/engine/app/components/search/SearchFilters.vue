<script setup lang="ts">
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import { text } from "../../../shared/lib/text";
import type { SearchFacets } from "../../composables/useSearch";
import type { CatalogFilterState, FilterParam } from "../../utils/catalog-query";
import FilterMenu from "../ui/FilterMenu.vue";

defineProps<{
  facets: SearchFacets | null;
  pending: boolean;
  selected: CatalogFilterState;
  open: boolean;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
  toggle: [param: FilterParam, value: string];
  year: [from: string, to: string];
  reset: [];
  "reset-group": [param: FilterParam];
}>();
</script>

<template>
  <DialogRoot :open="open" @update:open="(value) => emit('update:open', value)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[290] bg-scrim data-[state=open]:animate-fade-in" />
      <DialogContent
        class="fixed inset-y-0 right-0 z-overlay flex w-[340px] max-w-[86vw] flex-col bg-elevated shadow-panel outline-none data-[state=open]:animate-[slide-in-right_160ms_var(--nw-ease)]"
      >
        <DialogTitle class="sr-only">{{ text.filters.filter }}</DialogTitle>
        <div class="flex min-h-0 flex-1 flex-col">
          <div
            v-if="pending"
            class="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-caption text-muted"
          >
            <span class="size-5 animate-spin rounded-full border-2 border-line border-t-accent" />
            <span>{{ text.filters.loading }}</span>
          </div>
          <FilterMenu
            v-else
            variant="search"
            :open="open"
            :genres="facets?.genres ?? []"
            :tags="facets?.tags ?? []"
            :countries="facets?.countries ?? []"
            :age-ratings="facets?.ageRatings ?? []"
            :formats="facets?.formats ?? []"
            :statuses="facets?.statuses ?? []"
            :selected="selected"
            @close="emit('update:open', false)"
            @toggle="(param, value) => emit('toggle', param, value)"
            @year="(from, to) => emit('year', from, to)"
            @reset="emit('reset')"
            @reset-group="(param) => emit('reset-group', param)"
          />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
