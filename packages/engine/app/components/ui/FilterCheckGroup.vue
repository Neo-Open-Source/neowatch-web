<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from "reka-ui";
import Icon from "../Icon.vue";

defineProps<{
  label: string;
  options: readonly { value: string; label: string }[];
  selected: readonly string[];
}>();

const emit = defineEmits<{ toggle: [value: string] }>();
</script>

<template>
  <div class="py-3.5">
    <p class="pb-2 text-ui font-semibold text-ink">{{ label }}</p>
    <div class="grid grid-cols-2 gap-x-4">
      <label
        v-for="option in options"
        :key="option.value"
        class="-mx-1.5 flex cursor-pointer items-center gap-2.5 rounded-sm px-1.5 py-2 text-ui text-ink transition-colors hover:bg-surface-hover"
      >
        <CheckboxRoot
          :model-value="selected.includes(option.value)"
          class="size-[18px] shrink-0 rounded-[4px] border border-line-strong transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent"
          @update:model-value="emit('toggle', option.value)"
        >
          <CheckboxIndicator class="grid h-full w-full place-items-center text-on-accent">
            <Icon name="check-bold" :size="12" />
          </CheckboxIndicator>
        </CheckboxRoot>
        {{ option.label }}
      </label>
    </div>
  </div>
</template>
