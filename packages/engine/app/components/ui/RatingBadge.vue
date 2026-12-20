<script setup lang="ts">
import Icon from "../Icon.vue";

withDefaults(defineProps<{ rating: number; solid?: boolean }>(), { solid: false });
</script>

<template>
  <span
    class="inline-flex h-[21px] select-none items-center justify-center gap-[3px] rounded-[5px] px-[5px] text-meta leading-none font-semibold"
    :class="solid ? 'bg-rating text-on-rating shadow-chip' : 'bg-rating/25 text-rating'"
  >
    <Icon name="star-bold" :size="11" />
    {{ rating.toFixed(1) }}
  </span>
</template>
