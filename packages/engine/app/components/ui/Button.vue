<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "ghost" | "icon" | "text" | "primary";
    tone?: "default" | "danger" | "warning";
  }>(),
  { variant: "ghost", tone: "default" },
);
</script>

<template>
  <button
    class="inline-flex items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-strong"
    :class="[
      variant === 'icon' && 'size-11 shrink-0',
      variant === 'ghost' && 'min-h-11 gap-2 px-3 text-ui font-medium hover:bg-surface-hover',
      variant === 'text' && 'min-h-9 gap-1.5 px-1.5 py-1 text-caption font-medium',
      variant === 'primary' &&
        'min-h-11 gap-2 rounded-full bg-accent-strong px-5 text-ui font-semibold text-white hover:opacity-90',
      variant === 'primary'
        ? ''
        : tone === 'danger'
          ? 'text-danger hover:text-ink'
          : tone === 'warning'
            ? 'text-gold hover:text-ink'
            : 'text-muted hover:text-ink',
    ]"
  >
    <slot />
  </button>
</template>
