<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const emit = defineEmits<{ align: [] }>();
const { open, toggle } = useWatchPanel();

const button =
  "grid size-8 place-items-center rounded-sm text-white/75 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2";
</script>

<template>
  <div
    class="absolute top-3 right-3 z-overlay hidden items-center gap-0.5 rounded-md bg-white/10 p-1 backdrop-blur-xl lg:flex"
  >
    <button
      :class="button"
      type="button"
      :aria-label="text.watch.align"
      :title="text.watch.align"
      @click="emit('align')"
    >
      <Icon name="double-alt-arrow-up-linear" :size="16" pack="solar" />
    </button>
    <button
      :class="[button, 'group']"
      type="button"
      :aria-label="open ? text.watch.hidePanel : text.watch.showPanel"
      :title="open ? text.watch.hidePanel : text.watch.showPanel"
      :aria-pressed="open"
      aria-controls="watch-sources-panel"
      :data-panel="open ? 'shown' : 'hidden'"
      @click="toggle"
    >
      <Icon name="list-bold" :size="16" pack="solar" class="lg:hidden" />
      <Icon
        name="alt-arrow-right-linear"
        :size="16"
        pack="solar"
        class="max-lg:hidden transition-transform duration-(--nw-duration-base) ease-(--nw-ease) group-data-[panel=shown]:rotate-180"
      />
    </button>
  </div>
</template>
