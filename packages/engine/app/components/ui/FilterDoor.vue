<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import FilterResetButton from "./FilterResetButton.vue";

const props = defineProps<{
  items: readonly string[];
  selected: readonly string[];
  flush?: boolean;
}>();
const emit = defineEmits<{ toggle: [value: string]; reset: [] }>();

const search = ref("");

const visible = computed(() => {
  const query = search.value.trim().toLocaleLowerCase("ru");
  return query === ""
    ? props.items
    : props.items.filter((item) => item.toLocaleLowerCase("ru").includes(query));
});
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="shrink-0 px-2 pb-2">
      <label class="flex h-10 w-full min-w-0 items-center gap-2 rounded-md bg-field px-3 text-faint">
        <Icon name="magnifier-linear" :size="16" class="shrink-0 text-muted" />
        <input
          v-model="search"
          class="min-w-0 flex-1 bg-transparent text-ui text-ink placeholder:text-faint focus-visible:outline-none"
          type="search"
          :placeholder="text.filters.searchGenres"
          :aria-label="text.filters.searchGenres"
        />
      </label>
    </div>
    <div class="min-h-0 flex-1 overflow-y-auto px-2 py-1 [scrollbar-width:none]">
      <label
        v-for="item in visible"
        :key="item"
        class="flex cursor-pointer items-center gap-2.5 rounded-sm px-1.5 py-2 text-ui text-ink transition-colors hover:bg-surface-hover"
      >
        <input
          class="size-[18px] shrink-0 rounded-sm accent-accent"
          type="checkbox"
          :value="item"
          :checked="selected.includes(item)"
          @change="emit('toggle', item)"
        />
        {{ item }}
      </label>
      <p v-if="visible.length === 0" class="px-2 py-4 text-center text-caption text-muted">
        {{ text.states.empty }}
      </p>
    </div>
    <footer class="shrink-0">
      <FilterResetButton
        :class="!props.flush && 'rounded-b-lg'"
        tone="surface"
        @click="emit('reset')"
      />
    </footer>
  </div>
</template>
