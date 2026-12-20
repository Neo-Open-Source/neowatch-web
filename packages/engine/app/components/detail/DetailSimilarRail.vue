<script setup lang="ts">
import type { PosterItem } from "../../../shared/lib/poster-item";
import Panel from "../ui/Panel.vue";
import PosterRail from "../ui/PosterRail.vue";

withDefaults(
  defineProps<{
    title: string;
    icon: string;
    cards: PosterItem[];
    plainMobile?: boolean | undefined;
  }>(),
  { plainMobile: false },
);
</script>

<template>
  <Panel :title="title" :icon="icon" class="mt-5" :plain-mobile="plainMobile">
    <PosterRail :cards="cards" show-kind :show-rating="true" />
  </Panel>
</template>
