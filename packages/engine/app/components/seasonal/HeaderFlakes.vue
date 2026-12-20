<script setup lang="ts">
import Icon from "../Icon.vue";

const flakes = Array.from({ length: 18 }, (_, index) => ({
  left: `${((index + 0.5) * (100 / 18) + ((index % 3) - 1) * 1.2).toFixed(2)}%`,
  top: `${[22, 58, 40, 76][index % 4]}%`,
  size: 9 + (index % 4) * 3,
  opacity: 0.16 + (index % 4) * 0.06,
  rotate: (index * 53) % 360,
}));
</script>

<template>
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <Icon
      v-for="(flake, index) in flakes"
      :key="index"
      name="snowflake-linear"
      :size="flake.size"
      class="absolute text-muted"
      :style="{
        left: flake.left,
        top: flake.top,
        opacity: flake.opacity,
        transform: `rotate(${flake.rotate}deg)`,
      }"
    />
  </div>
</template>
