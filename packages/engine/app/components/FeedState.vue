<script setup lang="ts">
import Button from "./ui/Button.vue";

defineProps<{
  pending: boolean;
  error: boolean;
  empty: boolean;
  errorLabel: string;
  retryLabel: string;
  emptyLabel: string;
  emptyHint?: string;
}>();

const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <div
    v-if="pending"
    class="grid grid-cols-4 gap-x-2 gap-y-4 pt-1 desk:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] desk:gap-x-3 desk:gap-y-5"
    aria-hidden="true"
  >
    <div
      v-for="index in 8"
      :key="index"
      class="aspect-[5/7] animate-pulse rounded-sm bg-skeleton desk:rounded-poster"
    />
  </div>
  <div v-else-if="error" class="flex flex-col items-center gap-2 py-16 text-center">
    <p class="text-ui text-muted">{{ errorLabel }}</p>
    <Button variant="ghost" @click="emit('retry')">{{ retryLabel }}</Button>
  </div>
  <div v-else-if="empty" class="flex flex-col items-center gap-2 py-16 text-center">
    <p class="text-ui text-ink">{{ emptyLabel }}</p>
    <p v-if="emptyHint" class="text-caption text-muted">{{ emptyHint }}</p>
  </div>
  <slot v-else />
</template>
