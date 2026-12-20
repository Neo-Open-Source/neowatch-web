<script setup lang="ts">
import { useScrollLock } from "@vueuse/core";
import { text } from "../../../shared/lib/text";
import type { WatchProviderView, WatchTrackView } from "../../../shared/lib/watch/types";
import Icon from "../Icon.vue";
import IconButton from "../ui/IconButton.vue";

const props = defineProps<{
  providers: WatchProviderView[];
  tracks: WatchTrackView[];
  selectedTrack: string;
  activeSource: string;
  kind: "voice" | "subtitle";
}>();

const emit = defineEmits<{
  "select-track": [id: string];
  "select-source": [id: string];
  "select-kind": [kind: "voice" | "subtitle"];
}>();

const { open, mobile, close } = useWatchPanel();

const voice = computed(() => props.tracks.filter((track) => track.kind === "voice"));
const subtitle = computed(() => props.tracks.filter((track) => track.kind === "subtitle"));
const lists = computed(() => [
  { key: "voice" as const, items: voice.value },
  { key: "subtitle" as const, items: subtitle.value },
]);
const showTabs = computed(() => voice.value.length > 0 && subtitle.value.length > 0);
const available = computed(
  () => new Set(Object.keys(props.tracks.find((track) => track.id === props.selectedTrack)?.players ?? {})),
);

const hydrated = ref(false);
const scrollTarget = ref<HTMLElement | null>(null);
const scrollLocked = useScrollLock(scrollTarget);

onMounted(() => {
  hydrated.value = true;
  scrollTarget.value = document.documentElement;
});

watch(
  [open, mobile],
  ([isOpen, isMobile]) => {
    scrollLocked.value = isOpen && isMobile;
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  scrollLocked.value = false;
});
</script>

<template>
  <div
    class="fixed inset-0 z-menu hidden bg-scrim max-lg:data-[open=true]:block"
    :data-open="open && hydrated ? 'true' : 'false'"
    @click="close"
  />
  <aside
    id="watch-sources-panel"
    class="fixed inset-x-0 bottom-0 z-overlay flex max-h-[80dvh] flex-col overflow-hidden rounded-t-xl border border-line bg-panel shadow-panel max-lg:pointer-events-none max-lg:translate-y-full max-lg:opacity-0 max-lg:transition-[translate,opacity] max-lg:duration-200 max-lg:ease-(--nw-ease) max-lg:data-[open=true]:pointer-events-auto max-lg:data-[open=true]:translate-y-0 max-lg:data-[open=true]:opacity-100 lg:static lg:z-auto lg:max-h-none lg:min-h-0 lg:rounded-none lg:border-0 lg:bg-elevated lg:shadow-none lg:[contain:size]"
    :class="[
      open ? 'lg:w-[340px] xl:w-[380px]' : 'lg:w-0 xl:w-0',
      !hydrated && 'max-lg:invisible',
    ]"
    :data-open="open ? 'true' : 'false'"
    :aria-hidden="open ? undefined : 'true'"
    :inert="open ? undefined : true"
    :aria-label="text.watch.sources"
  >
    <div class="flex min-h-0 w-full flex-col lg:h-full lg:w-[340px] xl:w-[380px]">
      <div class="relative flex h-11 shrink-0 items-center justify-center gap-2 px-4">
        <Icon name="list-bold" :size="20" class="shrink-0 text-accent" />
        <span class="truncate text-heading font-bold">{{ text.watch.sources }}</span>
        <IconButton
          :label="text.search.close"
          class="absolute top-1/2 right-2 -translate-y-1/2 lg:hidden"
          @click="close"
        >
          <Icon name="close-bold" :size="16" />
        </IconButton>
      </div>
      <div
        class="flex gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          v-for="provider in providers"
          :key="provider.id"
          v-show="available.has(provider.id)"
          class="h-7 shrink-0 rounded-sm bg-surface px-2.5 text-caption font-medium text-muted transition-colors hover:text-ink aria-pressed:bg-accent aria-pressed:text-on-accent"
          type="button"
          :aria-pressed="provider.id === activeSource"
          @click="emit('select-source', provider.id)"
        >
          {{ provider.label }}
        </button>
      </div>
      <div class="flex min-h-0 flex-1 flex-col">
        <div
          v-show="showTabs"
          class="flex items-center gap-4 px-3"
          role="group"
          :aria-label="text.watch.sources"
        >
          <button
            class="relative h-10 text-ui font-medium text-muted transition-colors hover:text-ink aria-pressed:text-accent-text aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:bottom-0 aria-pressed:after:h-0.5 aria-pressed:after:bg-accent"
            type="button"
            :aria-pressed="kind === 'voice'"
            @click="emit('select-kind', 'voice')"
          >
            {{ text.watch.dubbing }}
            <span class="ps-1.5 text-caption text-faint">{{ voice.length }}</span>
          </button>
          <button
            class="relative h-10 text-ui font-medium text-muted transition-colors hover:text-ink aria-pressed:text-accent-text aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:bottom-0 aria-pressed:after:h-0.5 aria-pressed:after:bg-accent"
            type="button"
            :aria-pressed="kind === 'subtitle'"
            @click="emit('select-kind', 'subtitle')"
          >
            {{ text.watch.subtitles }}
            <span class="ps-1.5 text-caption text-faint">{{ subtitle.length }}</span>
          </button>
        </div>
        <ul
          v-for="list in lists"
          :key="list.key"
          v-show="!showTabs || list.key === kind"
          class="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          :data-watch-list="list.key"
        >
          <li v-for="item in list.items" :key="item.id">
            <button
              class="group flex h-11 w-full items-center justify-between gap-3 rounded-sm px-3 text-start text-subtitle text-muted transition-colors hover:bg-surface-hover hover:text-ink aria-pressed:bg-surface-hover aria-pressed:font-semibold aria-pressed:text-ink"
              type="button"
              :aria-pressed="item.id === selectedTrack"
              @click="emit('select-track', item.id)"
            >
              <span class="min-w-0 truncate">{{ item.label }}</span>
              <Icon
                v-if="item.id === selectedTrack"
                name="check-bold"
                :size="14"
                class="shrink-0 text-accent-text"
              />
            </button>
          </li>
        </ul>
      </div>
    </div>
  </aside>
</template>
