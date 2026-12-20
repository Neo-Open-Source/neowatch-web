<script setup lang="ts">
withDefaults(defineProps<{ label: string; tone?: "default" | "danger" }>(), { tone: "default" });

const button = ref<HTMLButtonElement | null>(null);

defineExpose({ focus: () => button.value?.focus() });
</script>

<template>
  <button
    ref="button"
    class="grid size-hit shrink-0 place-items-center rounded-md text-muted transition-colors focus-visible:outline-2 focus-visible:outline-line-strong max-desk:size-hit-touch"
    :class="
      tone === 'danger'
        ? 'hover:text-danger'
        : 'hover:bg-surface-hover hover:text-ink'
    "
    type="button"
    :aria-label="label"
  >
    <slot />
  </button>
</template>
