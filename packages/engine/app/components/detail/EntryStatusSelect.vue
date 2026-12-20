<script setup lang="ts">
import { useElementSize } from "@vueuse/core";
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import type { EntryStatus } from "../../../shared/lib/entry-status";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = defineProps<{
  statuses: { key: EntryStatus; label: string }[];
  value: EntryStatus | null;
}>();

const emit = defineEmits<{ "update:value": [EntryStatus | null] }>();

const NONE = "none";
const root = ref<HTMLElement | null>(null);
const { width } = useElementSize(root);

const onSelect = (value: unknown): void => {
  emit("update:value", value === NONE ? null : (value as EntryStatus));
};

const options = computed(() => [
  { key: NONE, label: text.detail.choose },
  ...props.statuses,
]);

const currentLabel = computed(() =>
  props.value === null
    ? text.detail.choose
    : (props.statuses.find((option) => option.key === props.value)?.label ?? text.detail.choose),
);
</script>

<template>
  <div ref="root" class="relative" data-status-select :data-value="value ?? ''">
    <SelectRoot :model-value="value ?? NONE" @update:model-value="onSelect">
      <SelectTrigger
        class="group flex h-10 w-full items-center justify-between gap-2 rounded-sm border border-line bg-field px-3 text-start text-ui text-ink outline-none transition-colors hover:border-line-strong aria-expanded:border-line-strong"
        type="button"
      >
        <SelectValue :placeholder="text.detail.choose">{{ currentLabel }}</SelectValue>
        <SelectIcon class="shrink-0 text-faint transition-transform group-aria-expanded:rotate-180">
          <Icon name="alt-arrow-down-bold" :size="16" />
        </SelectIcon>
      </SelectTrigger>

      <SelectPortal>
        <SelectContent
          position="popper"
          :side-offset="4"
          :style="{ '--nw-select-w': `${Math.round(width)}px` }"
          class="z-menu flex w-[var(--nw-select-w,220px)] flex-col overflow-hidden rounded-md border border-line bg-panel p-1 shadow-panel"
        >
          <SelectViewport>
            <SelectItem
              v-for="option in options"
              :key="option.key"
              :value="option.key"
              class="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-start text-ui text-muted outline-none transition-colors data-highlighted:bg-surface-hover data-highlighted:text-ink data-[state=checked]:text-ink"
            >
              <SelectItemText>{{ option.label }}</SelectItemText>
              <SelectItemIndicator class="text-accent">
                <Icon name="check-bold" :size="14" />
              </SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </div>
</template>
