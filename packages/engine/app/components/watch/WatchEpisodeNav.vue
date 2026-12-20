<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = defineProps<{
  slug: string;
  season: number | null;
  episode: number | null;
  episodes: number[];
  variant: "next" | "prev" | "header";
}>();

const href = (number: number | null): string => {
  if (number === null) return "";
  const params = new URLSearchParams();
  if (props.season !== null) params.set("season", String(props.season));
  params.set("episode", String(number));
  return `/watch/${props.slug}?${params.toString()}`;
};

const current = computed(() => props.episode ?? props.episodes[0] ?? null);
const index = computed(() => (current.value === null ? -1 : props.episodes.indexOf(current.value)));
const prev = computed(() => (index.value > 0 ? (props.episodes[index.value - 1] ?? null) : null));
const next = computed(() =>
  index.value >= 0 && index.value < props.episodes.length - 1
    ? (props.episodes[index.value + 1] ?? null)
    : null,
);
const target = computed(() => (props.variant === "next" ? next.value : prev.value));
const icon = computed(() =>
  props.variant === "next" ? "alt-arrow-right-bold" : "alt-arrow-left-bold",
);

const button =
  "grid size-10 shrink-0 place-items-center rounded-sm bg-surface text-muted transition-colors hover:bg-surface-hover hover:text-ink";
const stepperButton =
  "grid size-8 place-items-center text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-line-strong";
const stepperMuted = "grid size-8 place-items-center text-faint";
</script>

<template>
  <div
    v-if="variant === 'header' && current !== null && episodes.length > 1"
    class="hidden items-center gap-1 lg:flex"
  >
    <NuxtLink
      v-if="prev !== null"
      :class="stepperButton"
      :to="href(prev)"
      :aria-label="`${text.watch.episode} ${prev}`"
    >
      <Icon name="alt-arrow-left-linear" :size="15" />
    </NuxtLink>
    <span v-else :class="stepperMuted" aria-hidden="true">
      <Icon name="alt-arrow-left-linear" :size="15" />
    </span>
    <span class="min-w-16 text-center text-caption text-muted">
      {{ `${text.watch.episode} ${current}` }}
    </span>
    <NuxtLink
      v-if="next !== null"
      :class="stepperButton"
      :to="href(next)"
      :aria-label="`${text.watch.episode} ${next}`"
    >
      <Icon name="alt-arrow-right-linear" :size="15" />
    </NuxtLink>
    <span v-else :class="stepperMuted" aria-hidden="true">
      <Icon name="alt-arrow-right-linear" :size="15" />
    </span>
  </div>
  <template v-else-if="variant !== 'header' && episodes.length >= 2">
    <NuxtLink
      v-if="target !== null"
      :class="button"
      :to="href(target)"
      :aria-label="`${text.watch.episode} ${target}`"
    >
      <Icon :name="icon" :size="16" />
    </NuxtLink>
    <span v-else :class="[button, 'pointer-events-none opacity-35']" aria-hidden="true">
      <Icon :name="icon" :size="16" />
    </span>
  </template>
</template>
