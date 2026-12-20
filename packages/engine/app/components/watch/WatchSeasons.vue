<script setup lang="ts">
import { useEventListener, usePreferredReducedMotion, useScroll } from "@vueuse/core";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = defineProps<{
  slug: string;
  seasons: number[];
  current: number | null;
}>();

const emit = defineEmits<{ select: [season: number] }>();

const listEl = ref<HTMLElement | null>(null);
const { arrivedState, measure } = useScroll(listEl);
const reducedMotion = usePreferredReducedMotion();

const canPrev = computed(() => !arrivedState.left);
const canNext = computed(() => !arrivedState.right);
const railReady = ref(false);

const centerCurrent = (): void => {
  const list = listEl.value;
  if (list === null) return;
  const current = list.querySelector<HTMLElement>('[aria-current="page"]');
  if (current === null) return;
  const bounds = list.getBoundingClientRect();
  const item = current.getBoundingClientRect();
  list.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
};

onMounted(() => {
  void nextTick(() => {
    centerCurrent();
    measure();
    railReady.value = true;
  });
});

watch([() => props.current, () => props.seasons], () => {
  void nextTick(() => {
    centerCurrent();
    measure();
  });
});

useEventListener(
  listEl,
  "wheel",
  (event: WheelEvent) => railWheel(listEl.value, event),
  { passive: false },
);

const href = (season: number): string => `/watch/${props.slug}?season=${season}#player`;
const arrow =
  "grid size-6 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink [&[hidden]]:hidden";

const pick = (event: MouseEvent, season: number): void => {
  if (season === props.current) return;
  event.preventDefault();
  emit("select", season);
};
</script>

<template>
  <nav v-if="seasons.length > 1" class="flex min-w-0 items-center gap-2" :aria-label="text.watch.seasons">
    <span class="hidden shrink-0 text-meta font-medium text-ink desk:inline">{{ text.watch.season }}</span>
    <span class="flex min-w-0 items-center gap-1">
      <button
        v-show="railReady && canPrev"
        :class="arrow"
        type="button"
        :aria-label="text.nav.prev"
        @click="scrollRail(listEl, -1, reducedMotion !== 'reduce')"
      >
        <Icon name="alt-arrow-left-linear" :size="13" />
      </button>
      <span
        ref="listEl"
        class="flex w-max max-w-[104px] shrink-0 gap-0.5 overflow-x-auto rounded-md bg-elevated p-0.5 desk:max-w-[274px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
      >
        <a
          v-for="item in seasons"
          :key="item"
          class="flex h-7 w-8 shrink-0 items-center justify-center rounded-[5px] text-meta transition-colors"
          :class="
            item === current
              ? 'bg-accent font-semibold text-on-accent'
              : 'text-ink hover:bg-surface-hover'
          "
          :href="href(item)"
          :aria-current="item === current ? 'page' : undefined"
          @click="pick($event, item)"
        >
          {{ item }}
        </a>
      </span>
      <button
        v-show="railReady && canNext"
        :class="arrow"
        type="button"
        :aria-label="text.nav.next"
        @click="scrollRail(listEl, 1, reducedMotion !== 'reduce')"
      >
        <Icon name="alt-arrow-right-linear" :size="13" />
      </button>
    </span>
  </nav>
</template>
