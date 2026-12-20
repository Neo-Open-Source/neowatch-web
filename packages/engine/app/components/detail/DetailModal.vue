<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import Icon from "../Icon.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    closeLabel: string;
    icon?: string | undefined;
    size?: "sm" | "md" | "lg";
    scroll?: boolean;
  }>(),
  { size: "md", scroll: false },
);

const open = defineModel<boolean>("open", { default: false });

const widths = {
  sm: "w-[min(92vw,360px)]",
  md: "w-[min(92vw,460px)]",
  lg: "w-[min(94vw,760px)]",
} as const;

const widthClass = computed(() => widths[props.size]);
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-overlay bg-scrim-strong" />
      <DialogContent
        class="fixed inset-0 z-overlay m-auto flex h-fit flex-col rounded-lg bg-elevated p-0 shadow-panel outline-none max-desk:inset-x-0 max-desk:top-auto max-desk:bottom-0 max-desk:m-0 max-desk:w-full max-desk:max-w-full max-desk:rounded-b-none max-desk:rounded-t-lg"
        :class="[
          widthClass,
          scroll && 'max-h-[min(85dvh,calc(100dvh-3rem))]',
        ]"
      >
        <header class="flex items-center gap-2 px-5 pt-5 pb-3">
          <Icon v-if="icon" :name="icon" :size="20" class="shrink-0 text-accent" />
          <DialogTitle class="min-w-0 flex-1 truncate text-heading font-bold">{{ title }}</DialogTitle>
          <slot name="actions" />
          <DialogClose
            class="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-ink focus-visible:bg-surface-hover focus-visible:text-ink focus-visible:outline-none"
            type="button"
            :aria-label="closeLabel"
          >
            <Icon name="close-bold" :size="15" />
          </DialogClose>
        </header>
        <div :class="scroll ? 'min-h-0 overflow-y-auto px-5 pb-5' : 'px-5 pb-5'">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
