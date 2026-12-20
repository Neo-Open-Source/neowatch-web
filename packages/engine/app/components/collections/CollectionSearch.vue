<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const query = defineModel<string>({ default: "" });
</script>

<template>
  <label class="flex h-10 w-[320px] max-w-[40vw] items-center gap-2 rounded-md bg-surface px-3">
    <Icon name="magnifier-linear" :size="17" class="shrink-0 text-faint" />
    <input
      v-model="query"
      class="h-full min-w-0 flex-1 bg-transparent py-0 text-ui leading-none text-ink outline-none placeholder:text-faint"
      type="search"
      name="collectionSearch"
      :placeholder="text.filters.searchTitle"
      :aria-label="text.filters.searchTitle"
    />
  </label>
</template>
