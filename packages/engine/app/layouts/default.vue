<script setup lang="ts">
import Snowfall from "../components/seasonal/Snowfall.vue";

const season = useSeason();
const route = useRoute();

const showToTop = computed(
  () => route.path.startsWith("/catalog") || route.path.startsWith("/collections"),
);
</script>

<template>
  <div class="app-shell flex min-h-dvh flex-col bg-bg text-ink">
    <Snowfall v-if="season === 'winter'" />
    <AppHeader />
    <main class="app-main relative z-10 mx-auto w-full max-w-page flex-1 px-4 desk:px-4">
      <slot />
    </main>
    <AppFooter class="relative z-10 hidden desk:mt-8 desk:block" />
    <MobileNav class="relative z-10" />
    <ToTop v-if="showToTop" />
    <TosToast />
  </div>
</template>
