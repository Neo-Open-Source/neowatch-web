<script setup lang="ts">
import { text } from "../../../shared/lib/text";

const props = withDefaults(defineProps<{ rank: number; plain?: boolean }>(), { plain: false });

const medal = computed(() => {
  if (props.plain) return null;
  if (props.rank === 1) return "bg-gold";
  if (props.rank === 2) return "bg-silver";
  if (props.rank === 3) return "bg-bronze";
  return null;
});
</script>

<template>
  <span
    class="inline-flex h-[21px] items-center justify-center rounded-[5px] px-[5px] text-meta font-semibold select-none"
    :class="plain ? 'bg-surface-hover text-muted' : medal ? `${medal} text-on-medal` : 'bg-scrim text-white'"
  >
    <span class="sr-only">{{ text.card.rank }}: {{ rank }}</span>
    <span aria-hidden="true">#{{ rank }}</span>
  </span>
</template>
