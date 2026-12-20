<script setup lang="ts">
import { useMediaQuery, useScroll } from "@vueuse/core";
import CarouselArrow from "./CarouselArrow.vue";

withDefaults(defineProps<{ wide?: boolean; ariaHidden?: boolean }>(), {
  wide: false,
  ariaHidden: false,
});

const track = ref<HTMLElement | null>(null);
const { arrivedState, measure } = useScroll(track);
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

const canPrev = computed(() => !arrivedState.left);
const canNext = computed(() => !arrivedState.right);

const scrollByPage = (direction: 1 | -1): void => {
  const element = track.value;
  if (!element) return;
  const card = element.querySelector<HTMLElement>(":scope > li");
  const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
  const step = card ? card.offsetWidth + gap : 0;
  const pages = step > 0 ? Math.max(1, Math.floor(element.clientWidth / step)) : 0;
  element.scrollBy({
    left:
      step > 0
        ? direction * pages * step
        : direction * Math.round(element.clientWidth * 0.85),
    behavior: reducedMotion.value ? "auto" : "smooth",
  });
};
</script>

<template>
  <div
    class="group/carousel relative -mx-2 sm:-mx-4 sm:mt-1"
    :aria-hidden="ariaHidden || undefined"
  >
    <CarouselArrow v-show="canPrev" side="prev" @click="scrollByPage(-1)" />

    <ul
      ref="track"
      class="flex gap-1.5 overflow-x-auto scroll-smooth px-2 py-1 pt-0 [scrollbar-width:none] [scroll-padding-inline:0.5rem] [scroll-snap-type:x_mandatory] [&::-webkit-scrollbar]:hidden [&>li]:shrink-0 sm:gap-3 sm:px-4 sm:py-1 sm:[scroll-padding-inline:var(--nw-space-4)]"
      :class="
        wide
          ? '[&>li]:w-[210px] sm:[&>li]:w-[280px] lg:[&>li]:w-[300px]'
          : '[&>li]:w-[calc((100%_-_12px)/3)] sm:[&>li]:w-[168px] lg:[&>li]:w-[184px]'
      "
      @load.capture="measure"
    >
      <slot />
    </ul>

    <CarouselArrow v-show="canNext" side="next" @click="scrollByPage(1)" />
  </div>
</template>
