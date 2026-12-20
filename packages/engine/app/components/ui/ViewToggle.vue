<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const { view } = useCatalogUi();
</script>

<template>
  <div class="flex items-center gap-1">
    <button
      class="grid size-8 place-items-center rounded-sm transition-colors"
      :class="view === 'grid' ? 'text-accent' : 'text-muted hover:bg-surface-hover hover:text-ink'"
      type="button"
      :aria-pressed="view === 'grid'"
      :aria-label="text.filters.viewGrid"
      @click="view = 'grid'"
    >
      <Icon name="grid-2x2-bold" :size="18" />
    </button>
    <button
      class="grid size-8 place-items-center rounded-sm transition-colors"
      :class="view === 'list' ? 'text-accent' : 'text-muted hover:bg-surface-hover hover:text-ink'"
      type="button"
      :aria-pressed="view === 'list'"
      :aria-label="text.filters.viewList"
      @click="view = 'list'"
    >
      <Icon name="list-bold" :size="18" />
    </button>
  </div>
</template>
