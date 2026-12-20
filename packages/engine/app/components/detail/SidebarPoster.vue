<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import RatingBadge from "../ui/RatingBadge.vue";

defineProps<{
  title: string;
  poster?: string | undefined;
  posterOriginal?: string | undefined;
  rating: number;
}>();
</script>

<template>
  <figure
    class="relative mx-auto -mt-32 w-40 overflow-hidden rounded-poster bg-skeleton desk:mt-[-6rem] desk:w-full"
  >
    <img
      v-if="poster"
      class="aspect-[5/7] w-full object-cover"
      :src="imageSrc(poster, 'detail')"
      :data-fallback="imageSrc(posterOriginal, 'full')"
      :alt="title"
      width="260"
      height="364"
      decoding="async"
    />
    <div v-else class="aspect-[5/7] w-full" />
    <span v-if="rating > 0" class="absolute top-1.5 left-1.5">
      <RatingBadge :rating="rating" solid />
    </span>
  </figure>
</template>
