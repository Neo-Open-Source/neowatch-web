<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import { text } from "../../../shared/lib/text";
import type { RecentItem } from "../../../shared/lib/search/history";
import Icon from "../Icon.vue";

defineProps<{ history: string[]; recent: RecentItem[] }>();

const emit = defineEmits<{
  apply: [value: string];
  remove: [value: string];
  clear: [];
  "recent-remove": [key: string];
  "recent-clear": [];
  "recent-open": [item: RecentItem];
}>();

const recentHref = (item: RecentItem): string =>
  mediaUrl(item.key, item.titleOriginal, item.titleEnglish, item.title);
</script>

<template>
  <div class="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-4">
    <section v-if="history.length > 0" class="flex flex-col gap-1">
      <div class="flex items-center justify-between px-2">
        <h2 class="text-ui font-semibold text-muted">{{ text.search.history }}</h2>
        <button
          class="px-1.5 py-1 text-caption font-medium text-muted transition-colors hover:text-ink"
          type="button"
          @click="emit('clear')"
        >
          {{ text.search.clearHistory }}
        </button>
      </div>
      <ul class="flex flex-col">
        <li v-for="entry in history" :key="entry" class="flex items-center gap-1">
          <button
            class="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-start text-subtitle text-muted transition-colors hover:bg-surface-hover hover:text-ink"
            type="button"
            @click="emit('apply', entry)"
          >
            <Icon name="clock-circle-bold" :size="18" class="opacity-65" />
            <span class="truncate">{{ entry }}</span>
          </button>
          <button
            class="grid size-7 shrink-0 place-items-center rounded-sm text-faint transition-colors hover:bg-surface-hover hover:text-ink max-desk:size-11"
            type="button"
            :aria-label="text.search.removeHistory"
            @click="emit('remove', entry)"
          >
            <Icon name="close-bold" :size="16" />
          </button>
        </li>
      </ul>
    </section>

    <section v-if="recent.length > 0" class="flex flex-col gap-2">
      <div class="flex items-center justify-between px-2">
        <h2 class="text-ui font-semibold text-muted">{{ text.search.recent }}</h2>
        <button
          class="px-1.5 py-1 text-caption font-medium text-muted transition-colors hover:text-ink"
          type="button"
          @click="emit('recent-clear')"
        >
          {{ text.search.clearHistory }}
        </button>
      </div>
      <div class="grid grid-cols-3 gap-2 px-2 sm:grid-cols-4 lg:grid-cols-6">
        <div v-for="item in recent" :key="item.key" class="group/recent min-w-0">
          <NuxtLink
            class="block overflow-hidden rounded-poster bg-skeleton focus-visible:outline-none"
            :to="recentHref(item)"
            @click="emit('recent-open', item)"
          >
            <span class="block aspect-[var(--nw-poster-ratio)]">
              <img
                v-if="item.poster"
                class="size-full object-cover"
                :src="imageSrc(item.poster, 'card')"
                :data-fallback="imageSrc(item.posterOriginal, 'full')"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>
          </NuxtLink>
          <div class="flex min-w-0 items-center gap-1 pt-1">
            <NuxtLink
              class="line-clamp-2 min-w-0 flex-1 text-ui leading-snug text-muted transition-colors hover:text-ink"
              :to="recentHref(item)"
            >
              {{ item.title }}
            </NuxtLink>
            <button
              class="grid size-8 shrink-0 place-items-center text-faint transition-colors hover:text-danger"
              type="button"
              :aria-label="text.search.removeRecent"
              @click="emit('recent-remove', item.key)"
            >
              <Icon name="trash-bin-trash-bold" :size="17" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <div
      v-if="history.length === 0 && recent.length === 0"
      class="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center text-muted"
      role="status"
    >
      <Icon name="magnifier-linear" :size="32" class="opacity-50" />
      <p class="text-ui">{{ text.search.startTyping }}</p>
    </div>
  </div>
</template>
