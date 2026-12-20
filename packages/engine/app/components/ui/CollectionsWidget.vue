<script setup lang="ts">
import type { CollectionSummary } from "../../../shared/data/types";
import CollectionTile from "./CollectionTile.vue";

const props = withDefaults(
  defineProps<{ collections: CollectionSummary[] | null; limit?: number }>(),
  { limit: 4 },
);

const items = computed<(CollectionSummary | null)[]>(
  () =>
    props.collections?.slice(0, props.limit) ??
    Array.from({ length: props.limit }, () => null),
);
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <CollectionTile v-for="(collection, index) in items" :key="index" :collection="collection" />
  </div>
</template>
