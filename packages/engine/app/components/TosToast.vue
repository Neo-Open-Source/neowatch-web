<script setup lang="ts">
import { text } from "../../shared/lib/text";
import {
  acceptTos,
  declineTos,
  dropOutdatedTos,
  hasSeenTosPrompt,
} from "../../shared/lib/tos";
import Icon from "./Icon.vue";
import Button from "./ui/Button.vue";

const route = useRoute();
const visible = ref(false);
const previousVersion = ref<string | null>(null);

const sync = (): void => {
  if (previousVersion.value === null) previousVersion.value = dropOutdatedTos();
  visible.value = !route.path.startsWith("/watch/") && !hasSeenTosPrompt();
};

const accept = (): void => {
  acceptTos();
  document.documentElement.dataset.tos = "accepted";
  window.dispatchEvent(new Event("nw:tos-accepted"));
  visible.value = false;
};

const decline = (): void => {
  declineTos();
  visible.value = false;
};

onMounted(() => {
  sync();
  window.addEventListener("pageshow", sync);
});

onBeforeUnmount(() => window.removeEventListener("pageshow", sync));
watch(() => route.path, sync);
</script>

<template>
  <aside
    v-if="visible"
    class="fixed right-2 bottom-16 left-2 z-overlay rounded-md bg-panel px-3 py-2.5 shadow-panel desk:right-auto desk:bottom-4 desk:left-1/2 desk:w-[min(520px,92vw)] desk:-translate-x-1/2"
    role="dialog"
    :aria-label="text.tos.title"
  >
    <div class="flex flex-col gap-2 desk:flex-row desk:items-center desk:gap-2">
      <div class="flex min-w-0 items-start gap-2">
        <Icon name="info-circle-bold" :size="15" class="mt-0.5 text-accent" />
        <div class="min-w-0">
          <p v-if="previousVersion" class="text-ui leading-[1.4] text-muted">
            {{ text.tos.updated }}. {{ text.tos.updatedNote }}.
            <NuxtLink class="text-accent-strong hover:underline" to="/terms">{{ text.tos.link }}</NuxtLink>.
          </p>
          <p v-else class="text-ui leading-[1.4] text-muted">
            {{ text.tos.notice }}
            <NuxtLink class="text-accent-strong hover:underline" to="/terms">{{ text.tos.link }}</NuxtLink>.
          </p>
        </div>
      </div>
      <div class="flex shrink-0 items-center justify-end gap-1 desk:ml-1">
        <Button variant="ghost" type="button" @click="decline">{{ text.tos.decline }}</Button>
        <Button
          variant="ghost"
          class="font-semibold text-accent-text hover:text-accent-strong"
          type="button"
          @click="accept"
        >
          {{ text.tos.accept }}
        </Button>
      </div>
    </div>
  </aside>
</template>
