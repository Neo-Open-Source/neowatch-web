<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import SortButton from "./SortButton.vue";
import ViewToggle from "./ViewToggle.vue";

defineProps<{ sort: string }>();

const { panelOpen } = useCatalogUi();
</script>

<template>
  <div>
    <div class="relative hidden h-11 items-center justify-center gap-2 px-4 desk:flex">
      <Icon name="widget-bold" :size="20" class="text-accent" />
      <h1 class="text-heading font-bold">{{ text.nav.catalog }}</h1>
      <div class="absolute top-1/2 right-4 flex -translate-y-1/2 items-center gap-3">
        <button
          class="inline-flex h-8 items-center gap-1.5 rounded-sm px-2 text-meta font-medium text-muted transition-colors hover:bg-surface-hover hover:text-ink lg:hidden"
          type="button"
          :aria-expanded="panelOpen"
          aria-controls="catalog-filters"
          @click="panelOpen = true"
        >
          <Icon name="layers-bold" :size="16" />
          {{ text.filters.filter }}
        </button>
        <SortButton :current="sort" />
        <ViewToggle />
      </div>
    </div>
  </div>
</template>
