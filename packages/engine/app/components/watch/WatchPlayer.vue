<script setup lang="ts">
import { useEventListener, usePreferredReducedMotion } from "@vueuse/core";
import { text } from "../../../shared/lib/text";
import { acceptTos, isTosAccepted } from "../../../shared/lib/tos";
import type { WatchPlayerView } from "../../../shared/lib/watch/types";
import Button from "../ui/Button.vue";
import WatchControls from "./WatchControls.vue";

const props = defineProps<{ player: WatchPlayerView | null }>();

const accepted = ref(true);
const mounted = ref(false);
const playerEl = ref<HTMLElement | null>(null);
const reducedMotion = usePreferredReducedMotion();

const iframeSrc = computed(() => {
  if (!mounted.value) return undefined;
  return props.player?.url;
});

const scrollToPlayer = (
  behavior: ScrollBehavior = reducedMotion.value === "reduce" ? "auto" : "smooth",
): void => {
  const element = playerEl.value;
  if (element === null) return;
  window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY, behavior });
};

const syncAccepted = (): void => {
  accepted.value = isTosAccepted();
  document.documentElement.dataset.tos = accepted.value ? "accepted" : "pending";
};

const accept = (): void => {
  acceptTos();
  document.documentElement.dataset.tos = "accepted";
  window.dispatchEvent(new Event("nw:tos-accepted"));
};

onMounted(() => {
  mounted.value = true;
  syncAccepted();
  if (location.hash === "#player") requestAnimationFrame(() => scrollToPlayer("auto"));
});

if (import.meta.client) useEventListener(window, "nw:tos-accepted", syncAccepted);
</script>

<template>
  <section
    ref="playerEl"
    id="player"
    class="relative isolate grid aspect-video w-full place-items-center overflow-hidden bg-black"
    :aria-label="text.watch.player"
  >
    <p v-if="!player" class="px-6 text-center text-meta text-muted">{{ text.watch.videoSoon }}</p>
    <iframe
      v-if="accepted && player"
      :key="player.url"
      class="absolute inset-0 h-full w-full border-0 bg-black"
      :src="iframeSrc"
      :data-src="player.url"
      width="1280"
      height="720"
      :title="text.watch.player"
      allow="autoplay; fullscreen; picture-in-picture"
      allowfullscreen
      referrerpolicy="unsafe-url"
      data-watch-iframe
    />
    <div
      v-show="player && !accepted"
      class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black px-6 text-center"
    >
      <p class="max-w-[34rem] text-ui leading-[1.5] text-white/70">
        {{ text.tos.gateNotice }}
        <NuxtLink class="text-accent-text hover:underline" to="/terms">{{ text.tos.gateLink }}</NuxtLink>.
      </p>
      <Button variant="primary" type="button" @click="accept">{{ text.tos.accept }}</Button>
    </div>
    <WatchControls @align="scrollToPlayer()" />
  </section>
</template>
