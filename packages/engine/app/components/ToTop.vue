<script setup lang="ts">
import { text } from "../../shared/lib/text";
import Icon from "./Icon.vue";

const open = ref(false);

const scrollBox = (): HTMLElement | null => {
  const main = document.querySelector<HTMLElement>(".app-main");
  return main !== null && main.scrollHeight > main.clientHeight + 4 ? main : null;
};

const sync = (): void => {
  const box = scrollBox();
  const top = box?.scrollTop ?? document.scrollingElement?.scrollTop ?? 0;
  const height = box?.clientHeight ?? window.innerHeight;
  const total = box?.scrollHeight ?? (document.scrollingElement?.scrollHeight ?? 0);
  const atBottom = top + height >= total - 100;
  open.value = top > 600 && !atBottom;
};

const toTop = (): void => {
  const box = scrollBox();
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (box !== null) box.scrollTo({ top: 0, behavior });
  else window.scrollTo({ top: 0, behavior });
};

onMounted(() => {
  sync();
  document.addEventListener("scroll", sync, { passive: true, capture: true });
  window.addEventListener("resize", sync, { passive: true });
});

onBeforeUnmount(() => {
  document.removeEventListener("scroll", sync, { capture: true });
  window.removeEventListener("resize", sync);
});
</script>

<template>
  <button
    class="to-top fixed z-menu inline-flex h-11 translate-y-2 items-center gap-2 rounded-full bg-elevated px-5 text-ui font-medium text-muted opacity-0 shadow-small transition-[opacity,translate] duration-150 ease-[var(--nw-ease)] hover:text-accent data-[open=true]:translate-y-0 data-[open=true]:text-ink data-[open=true]:opacity-100"
    type="button"
    :aria-label="text.nav.toTop"
    :data-open="open"
    :inert="!open"
    @click="toTop"
  >
    <Icon name="alt-arrow-up-linear" :size="18" />
    {{ text.nav.toTop }}
  </button>
</template>
