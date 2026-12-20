<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

withDefaults(defineProps<{ tone?: "surface" | "elevated" }>(), { tone: "surface" });

const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <button
    class="inline-flex h-11 w-full items-center justify-center gap-2 text-ui font-medium text-muted transition-colors hover:text-ink"
    :class="tone === 'elevated' ? 'bg-elevated' : 'bg-surface'"
    type="button"
    @click="emit('click')"
  >
    <Icon name="refresh-bold" :size="16" />
    {{ text.filters.reset }}
  </button>
</template>
