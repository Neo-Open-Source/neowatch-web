<script setup lang="ts">
import { useElementSize } from "@vueuse/core";
import { text } from "../../shared/lib/text";
import Icon from "./Icon.vue";
import IconButton from "./ui/IconButton.vue";
import HeaderFlakes from "./seasonal/HeaderFlakes.vue";
import SiteSwitcher from "./SiteSwitcher.vue";
import SortButton from "./ui/SortButton.vue";
import UserMenu from "./UserMenu.vue";
import ViewToggle from "./ui/ViewToggle.vue";

const site = useSite();
const route = useRoute();
const drawerOpen = ref(false);
const searchOpen = ref(false);
const { panelOpen } = useCatalogUi();
const season = useSeason();

const titleBox = ref<HTMLElement | null>(null);
const { width: titleWidth } = useElementSize(titleBox);
const siteMenuOffset = computed(() => -(titleWidth.value + 12));

const searchButton = ref<{ focus: () => void } | null>(null);

watch(searchOpen, (open, wasOpen) => {
  if (!open && wasOpen) nextTick(() => searchButton.value?.focus());
});

const isActive = (href: string): boolean =>
  href === "/" ? route.path === "/" : route.path === href || route.path.startsWith(`${href}/`);

const hasBottomMenu = computed(
  () => route.path === "/catalog" || route.path === "/collections",
);

const catalogSort = computed(() => {
  const value = route.query.sort;
  return typeof value === "string" && value in text.sorts ? value : "popular";
});

const hasCatalogFilters = computed(
  () =>
    FILTER_PARAMS.some(
      (param) => route.query[param] !== undefined && route.query[param] !== "",
    ) ||
    route.query.yearFrom !== undefined ||
    route.query.yearTo !== undefined,
);

const resetHref = computed(() => {
  const qs = queryToString(resetCatalogQuery(route.query));
  return qs ? `${route.path}?${qs}` : route.path;
});

onMounted(() => {
  const onKeydown = (event: KeyboardEvent): void => {
    // `code` instead of `key`: on a Russian layout Ctrl+K yields key "л".
    if ((event.metaKey || event.ctrlKey) && event.code === "KeyK" && !event.repeat) {
      event.preventDefault();
      searchOpen.value = !searchOpen.value;
      return;
    }
    if (event.key !== "/" || searchOpen.value) return;
    const target = event.target;
    const editable =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT");
    if (!editable) {
      event.preventDefault();
      searchOpen.value = true;
    }
  };
  document.addEventListener("keydown", onKeydown);
  onBeforeUnmount(() => document.removeEventListener("keydown", onKeydown));
});
</script>

<template>
  <header
    class="app-header sticky top-0 z-header bg-header"
    :class="hasBottomMenu && 'max-desk:rounded-b-lg'"
    data-app-header
  >
    <HeaderFlakes v-if="season === 'winter'" />
    <div
      class="mx-auto flex h-[var(--nw-header-height)] w-full max-w-page items-center gap-3 px-2 pe-0 sm:px-4"
    >
      <div ref="titleBox" class="flex shrink-0 items-center">
        <NuxtLink
          class="flex h-[var(--nw-header-height)] items-center text-heading font-bold text-ink"
          to="/"
        >
          {{ site.title }}
        </NuxtLink>
      </div>
      <div class="hidden shrink-0 desk:block">
        <SiteSwitcher compact :align-offset="siteMenuOffset" />
      </div>

      <nav class="ms-auto hidden desk:block" :aria-label="site.title">
        <ul class="flex items-center gap-1">
          <li v-for="link in site.nav" :key="link.href">
            <NuxtLink
              class="flex h-[var(--nw-header-height)] items-center gap-2 px-2 text-ui whitespace-nowrap transition-colors lg:px-3"
              :class="
                isActive(link.href)
                  ? 'font-semibold text-accent-text'
                  : 'font-medium text-muted hover:text-ink'
              "
              :to="link.href"
              :aria-current="isActive(link.href) ? 'page' : undefined"
            >
              <Icon v-if="link.icon" :name="link.icon" :size="17" class="hidden lg:inline-flex" />
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="ms-auto flex items-center gap-1 max-desk:gap-0 desk:ms-0">
        <IconButton ref="searchButton" :label="text.nav.search" @click="searchOpen = true">
          <Icon name="magnifier-linear" :size="20" />
        </IconButton>
        <IconButton
          :label="text.nav.menu"
          class="desk:hidden"
          aria-haspopup="dialog"
          :aria-expanded="drawerOpen"
          @click="drawerOpen = true"
        >
          <Icon name="dots-vertical-bold" :size="20" />
        </IconButton>
      </div>

      <UserMenu />
    </div>

    <div
      v-if="route.path === '/catalog'"
      class="mx-auto flex h-11 w-full max-w-page items-center gap-1.5 px-3 pb-1 desk:hidden"
    >
      <h1 class="sr-only">{{ text.nav.catalog }}</h1>
      <SortButton :current="catalogSort" variant="chip" />
      <button
        class="inline-flex h-9 items-center gap-1.5 rounded-md bg-elevated px-3 text-meta font-semibold text-ink transition-colors hover:bg-surface-hover"
        type="button"
        :aria-expanded="panelOpen"
        aria-controls="catalog-filters"
        @click="panelOpen = true"
      >
        <Icon name="layers-bold" :size="16" />
        {{ text.filters.filter }}
      </button>
      <div class="ms-auto flex shrink-0 items-center gap-0.5">
        <NuxtLink
          v-if="hasCatalogFilters"
          class="grid size-8 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-hover hover:text-ink"
          :to="resetHref"
          :aria-label="text.filters.reset"
        >
          <Icon name="refresh-bold" :size="17" />
        </NuxtLink>
        <ViewToggle />
      </div>
    </div>
  </header>

  <MobileDrawer v-model:open="drawerOpen" />
  <SearchOverlay v-model:open="searchOpen" :placeholder="site.searchPlaceholder" />
</template>
