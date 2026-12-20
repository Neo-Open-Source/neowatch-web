<script setup lang="ts">
import type { PosterItem } from "../../../shared/lib/poster-item";
import Carousel from "./Carousel.vue";
import PosterCard from "../PosterCard.vue";

withDefaults(
  defineProps<{
    cards: PosterItem[];
    showKind?: boolean;
    badge?: string;
    showRating?: boolean;
  }>(),
  { showKind: false, showRating: true },
);
</script>

<template>
  <Carousel>
    <PosterCard
      v-for="(card, index) in cards"
      :key="card.key"
      :card="card"
      :href="card.href"
      :show-kind="showKind"
      :badge="badge"
      :show-rating="showRating"
      :show-favorite="false"
      :priority="index < 3"
    />
  </Carousel>
</template>
