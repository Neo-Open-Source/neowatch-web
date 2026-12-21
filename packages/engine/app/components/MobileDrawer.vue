<script setup lang="ts">
import { text } from "../../shared/lib/text";
import Icon from "./Icon.vue";
import Sheet from "./ui/Sheet.vue";
import ThemeControl from "./ui/ThemeControl.vue";

const site = useSite();
const { sites, current } = useSites();
const buildId = useRuntimeConfig().app.buildId;

const open = defineModel<boolean>("open", { default: false });

const rows = computed(() => [
  { label: text.nav.favorites, icon: "heart-bold", href: undefined },
  { label: text.nav.notifications, icon: "bell-bold", href: undefined },
  {
    label: text.nav.profile,
    icon: "user-bold",
    href: site.features.account ? "/profile" : undefined,
  },
  { label: text.nav.settings, icon: "settings-bold", href: undefined },
]);

const rowClass =
  "flex h-10 w-full items-center gap-3 rounded-md px-2 text-start text-ui transition-colors";
</script>

<template>
  <Sheet
    v-model:open="open"
    :title="text.nav.menu"
    :close-label="text.search.close"
    side="end"
  >
    <div class="flex flex-col gap-2 p-2.5">
      <ThemeControl size="md" />

      <div class="flex flex-col gap-0.5">
        <button
          :class="[rowClass, 'cursor-not-allowed text-faint select-none']"
          type="button"
          disabled
        >
          <Icon name="user-bold" :size="17" />
          <span class="min-w-0 flex-1 truncate">{{ text.nav.signIn }}</span>
        </button>

        <template v-for="row in rows" :key="row.label">
          <NuxtLink
            v-if="row.href"
            :class="[rowClass, 'text-ink hover:bg-surface-hover']"
            :to="row.href"
            @click="open = false"
          >
            <Icon :name="row.icon" :size="17" class="text-muted" />
            <span class="min-w-0 flex-1 truncate">{{ row.label }}</span>
            <Icon name="alt-arrow-right-linear" :size="16" class="text-faint" />
          </NuxtLink>
          <button
            v-else
            :class="[rowClass, 'cursor-not-allowed text-faint select-none']"
            type="button"
            disabled
          >
            <Icon :name="row.icon" :size="17" />
            <span class="min-w-0 flex-1 truncate">{{ row.label }}</span>
          </button>
        </template>
      </div>

      <div>
        <h3 class="px-3 pb-1.5 text-caption font-semibold text-faint">{{ text.sites.switch }}</h3>
        <ul class="flex flex-col gap-0.5">
          <li v-for="item in sites" :key="item.id">
            <a
              class="flex h-10 items-center gap-3 rounded-md px-2 text-ui transition-colors hover:bg-surface-hover"
              :class="item.id === current ? 'font-semibold text-ink' : 'text-muted'"
              :href="item.origin"
              :aria-current="item.id === current ? 'page' : undefined"
            >
              <Icon
                :name="item.id === 'neowatch' ? 'widget-bold' : 'play-bold'"
                :size="17"
                class="text-muted"
              />
              <span class="min-w-0 flex-1 truncate">{{ item.title }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>

    <footer
      class="shrink-0 px-3 pt-1 pb-[calc(0.75rem+var(--nw-safe-bottom))] text-center text-caption text-faint"
    >
      {{ site.title }}<template v-if="buildId"> · {{ text.footer.build }} {{ buildId }}</template>
    </footer>
  </Sheet>
</template>
