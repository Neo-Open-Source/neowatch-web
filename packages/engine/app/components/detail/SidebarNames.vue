<script setup lang="ts">
import type { DetailData } from "../../../shared/data/types";
import { text } from "../../../shared/lib/text";
import DetailModal from "./DetailModal.vue";

defineProps<{ names: DetailData["names"] }>();

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <DetailModal
    v-model:open="open"
    :title="text.detail.altNames"
    :close-label="text.search.close"
    icon="book-bold"
    scroll
  >
    <dl class="flex flex-col gap-4">
      <div>
        <dt class="text-caption text-muted">{{ text.detail.nameRu }}</dt>
        <dd class="mt-0.5 text-ui text-ink">{{ names.ru }}</dd>
      </div>
      <div v-if="names.en">
        <dt class="text-caption text-muted">{{ text.detail.nameEn }}</dt>
        <dd class="mt-0.5 text-ui text-ink">{{ names.en }}</dd>
      </div>
      <div v-if="names.uk">
        <dt class="text-caption text-muted">{{ text.detail.nameUk }}</dt>
        <dd class="mt-0.5 text-ui text-ink">{{ names.uk }}</dd>
      </div>
      <div v-if="names.original">
        <dt class="text-caption text-muted">{{ text.detail.nameOriginal }}</dt>
        <dd class="mt-0.5 text-ui text-ink">{{ names.original }}</dd>
      </div>
      <div v-if="names.alternatives.length > 0">
        <dt class="text-caption text-muted">{{ text.detail.altNames }}</dt>
        <dd class="mt-1.5 flex flex-wrap gap-1.5">
          <span
            v-for="name in names.alternatives"
            :key="name"
            class="rounded-md bg-surface px-2 py-1 text-caption text-ink"
          >
            {{ name }}
          </span>
        </dd>
      </div>
    </dl>
  </DetailModal>
</template>
