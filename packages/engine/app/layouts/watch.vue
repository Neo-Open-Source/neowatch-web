<script setup lang="ts">
import AppFooter from "../components/AppFooter.vue";
import TosToast from "../components/TosToast.vue";

const site = useSite();
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-bg text-ink">
    <a
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-overlay focus:rounded-sm focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent"
      href="#main"
    >
      {{ site.title }}
    </a>
    <main id="main" class="flex flex-1 flex-col">
      <slot />
    </main>
    <AppFooter class="mt-0" />
    <TosToast />
  </div>
</template>
