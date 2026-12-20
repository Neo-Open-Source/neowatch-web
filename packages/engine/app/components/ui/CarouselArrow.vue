<script setup lang="ts">
import Icon from "../Icon.vue";
import { text } from "../../../shared/lib/text";

defineProps<{ side: "prev" | "next" }>();
const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <button
    class="absolute top-1/2 z-20 flex h-[51px] w-[35px] cursor-pointer items-center justify-center rounded-[15px] bg-elevated/90 text-ink opacity-0 shadow-[0_2px_6px_-2px_rgb(0_0_0/0.45),0_6px_12px_-10px_rgb(0_0_0/0.3)] transition-[opacity,background-color] duration-200 group-hover/carousel:opacity-100 hover:bg-elevated focus-visible:opacity-100"
    :class="[side === 'prev' ? 'left-0' : 'right-0', '-translate-y-[calc(50%+31px)]']"
    type="button"
    :aria-label="side === 'prev' ? text.nav.prev : text.nav.next"
    @click="emit('click')"
  >
    <Icon :name="side === 'prev' ? 'alt-arrow-left-linear' : 'alt-arrow-right-linear'" :size="20" />
  </button>
</template>
