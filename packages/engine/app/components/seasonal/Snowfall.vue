<script setup lang="ts">
import Icon from "../Icon.vue";

const flakes = Array.from({ length: 28 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  size: 10 + ((index * 5) % 12),
  delay: -((index * 1.7) % 12),
  duration: 9 + ((index * 3) % 9),
  opacity: 0.3 + (index % 4) * 0.12,
}));
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    <span
      v-for="(flake, index) in flakes"
      :key="index"
      class="snowflake text-muted"
      :style="{
        left: `${flake.left}%`,
        width: `${flake.size}px`,
        height: `${flake.size}px`,
        animationDelay: `${flake.delay}s`,
        animationDuration: `${flake.duration}s`,
        opacity: flake.opacity,
      }"
    >
      <Icon name="snowflake-linear" :size="flake.size" />
    </span>
  </div>
</template>
