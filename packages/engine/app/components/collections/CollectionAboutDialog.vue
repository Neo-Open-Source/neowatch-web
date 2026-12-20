<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import DetailModal from "../detail/DetailModal.vue";

defineProps<{ description: string }>();

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <DetailModal
    v-model:open="open"
    :title="text.detail.collectionAbout"
    :close-label="text.search.close"
    icon="info-circle-bold"
    scroll
  >
    <p class="text-ui leading-relaxed text-ink">{{ description }}</p>
  </DetailModal>
</template>
