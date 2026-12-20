<script setup lang="ts">
import { text } from "../../../shared/lib/text";

defineProps<{ info: [string, string][] }>();

const shortLabel = (label: string): string => text.detail.infoShort[label] ?? label;
</script>

<template>
  <div
    class="mt-3 overflow-hidden rounded-md bg-elevated shadow-card max-desk:mt-0 max-desk:overflow-visible max-desk:rounded-none max-desk:bg-transparent max-desk:shadow-none"
  >
    <dl
      class="max-desk:-mx-4 max-desk:flex max-desk:items-start max-desk:justify-between max-desk:gap-3 max-desk:bg-surface max-desk:px-4 max-desk:py-2.5"
    >
      <div
        v-for="([label, value], index) in info"
        :key="label"
        class="flex items-start justify-between gap-3 px-3 py-2 max-desk:min-w-0 max-desk:flex-1 max-desk:flex-col max-desk:justify-start max-desk:gap-0.5 max-desk:px-0 max-desk:py-0"
        :class="index > 0 && 'border-t border-line/60 max-desk:border-t-0'"
      >
        <dt class="shrink-0 truncate text-ui text-faint max-desk:text-caption">
          <span class="max-desk:hidden">{{ label }}</span>
          <span class="hidden max-desk:inline">{{ shortLabel(label) }}</span>
        </dt>
        <dd
          class="min-w-0 truncate text-right text-ui font-medium text-ink max-desk:text-start"
        >
          {{ value }}
        </dd>
      </div>
    </dl>
  </div>
</template>
