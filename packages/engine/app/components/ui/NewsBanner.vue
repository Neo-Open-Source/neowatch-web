<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import IconButton from "./IconButton.vue";

const KEY = "nw_news_banner_dismissed";
const visible = ref(true);

onMounted(() => {
  visible.value = localStorage.getItem(KEY) !== "true";
});

const dismiss = (): void => {
  localStorage.setItem(KEY, "true");
  visible.value = false;
};
</script>

<template>
  <div v-if="visible" class="relative overflow-hidden rounded-md bg-elevated">
    <a
      class="flex items-center gap-3 px-4 py-3"
      :href="text.banner.tgUrl"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon name="telegram" :size="22" class="text-ink" />
      <span class="min-w-0 flex-1">
        <span class="block text-ui font-semibold">{{ text.banner.tg }}</span>
        <span class="block truncate text-caption text-faint">{{ text.banner.tgNote }}</span>
      </span>
    </a>
    <IconButton
      :label="text.banner.close"
      tone="danger"
      class="absolute top-1.5 right-1.5"
      @click="dismiss"
    >
      <Icon name="close-bold" :size="16" />
    </IconButton>
  </div>
</template>
