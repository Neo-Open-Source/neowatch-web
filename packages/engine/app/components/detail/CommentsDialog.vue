<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import DetailModal from "./DetailModal.vue";

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <DetailModal
    v-model:open="open"
    :title="text.detail.comment"
    :close-label="text.search.close"
    icon="info-circle-bold"
  >
    <p class="px-4 py-6 text-center text-ui text-faint">{{ text.detail.commentsEmpty }}</p>
  </DetailModal>
</template>
