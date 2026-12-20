<script setup lang="ts">
defineProps<{
  title: string;
  titleOriginal?: string | null | undefined;
}>();
</script>

<template>
  <header class="detail-title min-w-0">
    <h1 class="text-heading font-bold text-ink">{{ title }}</h1>
    <p v-if="titleOriginal" class="pt-0.5 text-meta text-muted">{{ titleOriginal }}</p>
  </header>
</template>
