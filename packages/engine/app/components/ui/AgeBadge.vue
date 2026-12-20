<script setup lang="ts">
withDefaults(defineProps<{ label: string; compact?: boolean }>(), { compact: false });
</script>

<template>
  <span
    class="inline-flex select-none items-center font-semibold"
    :class="
      compact
        ? 'h-[21px] rounded-[5px] bg-danger-strong/15 px-[7px] text-meta text-danger-strong'
        : 'rounded-sm bg-danger-strong/15 px-2.5 py-1 text-caption text-danger-strong lg:px-3 lg:py-1.5 lg:text-meta'
    "
  >
    {{ label }}
  </span>
</template>
