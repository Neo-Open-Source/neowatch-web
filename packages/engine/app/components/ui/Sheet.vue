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

withDefaults(
  defineProps<{
    title: string;
    closeLabel: string;
    side?: "bottom" | "start" | "end";
  }>(),
  { side: "bottom" },
);

const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-overlay bg-scrim-strong data-[state=open]:animate-fade-in"
      />
      <DialogContent
        class="fixed z-overlay flex flex-col bg-elevated shadow-panel outline-none"
        :class="
          side === 'start'
            ? 'inset-y-0 left-0 w-80 max-w-[85vw] data-[state=open]:animate-[slide-in_160ms_var(--nw-ease)]'
            : side === 'end'
              ? 'inset-y-0 right-0 w-[min(86vw,360px)] data-[state=open]:animate-[slide-in-right_160ms_var(--nw-ease)]'
              : 'inset-x-0 bottom-0 max-h-[86dvh] rounded-t-lg pb-[var(--nw-safe-bottom)] data-[state=open]:animate-sheet-in'
        "
      >
        <div class="flex shrink-0 items-center gap-1 px-3 pt-2 pb-3">
          <DialogTitle class="flex-1 truncate text-subtitle font-semibold text-ink">
            {{ title }}
          </DialogTitle>
          <DialogClose
            class="grid size-11 shrink-0 place-items-center text-ink transition-colors hover:text-muted focus-visible:outline-2 focus-visible:outline-line-strong"
            :aria-label="closeLabel"
          >
            <Icon name="close-bold" :size="18" />
          </DialogClose>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
