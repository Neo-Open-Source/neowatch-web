<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = withDefaults(defineProps<{ size?: "sm" | "md" }>(), { size: "sm" });

const { mode, cycle } = useTheme();

const label = computed(() => `${text.theme.label}: ${text.theme[mode.value]}`);
const iconSize = computed(() => (props.size === "md" ? 17 : 16));
</script>

<template>
  <div
    class="flex items-center gap-2.5"
    :class="
      size === 'md'
        ? 'h-12 rounded-lg bg-field px-3 text-ui text-ink'
        : 'h-9 rounded-md px-2.5 text-ui text-ink'
    "
  >
    <Icon
      :name="mode === 'system' ? 'contrast-bold' : mode === 'dark' ? 'moon-bold' : 'sun-bold'"
      :size="iconSize"
      class="shrink-0 text-muted"
    />
    <span class="min-w-0 flex-1 truncate">{{ label }}</span>
    <button
      class="group/switch relative ml-auto shrink-0 rounded-full bg-line-strong transition-colors data-[mode=system]:bg-accent aria-pressed:bg-accent"
      :class="size === 'md' ? 'h-8 w-[52px]' : 'h-6 w-11'"
      type="button"
      :aria-label="text.theme.label"
      :aria-pressed="mode === 'dark'"
      :data-mode="mode"
      @click="cycle"
    >
      <span
        class="absolute top-1 left-1 rounded-full bg-white transition-transform duration-150 group-data-[mode=system]/switch:translate-x-2.5 group-aria-pressed/switch:translate-x-5"
        :class="size === 'md' ? 'size-6' : 'size-4'"
      />
    </button>
  </div>
</template>
