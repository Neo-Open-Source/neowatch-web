<script setup lang="ts">
import { imageSrc, imageSrcSet } from "../../../shared/lib/image";

defineProps<{
  banner?: string | undefined;
  bannerOriginal?: string | undefined;
  poster?: string | undefined;
}>();
</script>

<template>
  <div
    class="detail-banner relative desk:-mx-4 h-64 overflow-hidden rounded-md shadow-card max-desk:-mt-3 max-desk:h-[248px] max-desk:rounded-none max-desk:shadow-none desk:h-72"
  >
    <img
      v-if="banner"
      class="absolute inset-0 h-full w-full object-cover"
      :src="imageSrc(banner, 'full')"
      :srcset="imageSrcSet(banner)"
      sizes="100vw"
      :data-fallback="imageSrc(bannerOriginal, 'full')"
      alt=""
      width="1400"
      height="288"
      loading="eager"
      decoding="async"
      fetchpriority="high"
    />
    <div v-else class="absolute inset-0 bg-surface" aria-hidden="true">
      <img
        v-if="poster"
        class="size-full scale-110 object-cover opacity-30 blur-xl"
        :src="imageSrc(poster, 'detail')"
        alt=""
        width="600"
        height="900"
        loading="eager"
        decoding="async"
      />
    </div>
    <div
      class="nw-banner-fade absolute inset-x-0 bottom-0 h-1/2 opacity-70 max-desk:h-2/3 max-desk:opacity-90"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.nw-banner-fade {
  background: linear-gradient(to top, var(--nw-banner-fade), transparent 66%);
}
</style>
