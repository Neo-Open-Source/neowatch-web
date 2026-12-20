<script setup lang="ts">
import { useResizeObserver } from "@vueuse/core";
import { text } from "../../../shared/lib/text";
import AgeBadge from "../ui/AgeBadge.vue";

const props = defineProps<{
  description: string | null | undefined;
  tags: string[];
  ageRating?: string | undefined;
}>();

const VISIBLE_CHIPS = 8;

const expanded = ref(false);
const descriptionEl = ref<HTMLElement | null>(null);
const overflowing = ref(false);

const measure = (): void => {
  const el = descriptionEl.value;
  if (!el) return;
  if (expanded.value) {
    overflowing.value = true;
    return;
  }
  overflowing.value = el.scrollHeight > el.clientHeight + 1;
};

useResizeObserver(descriptionEl, measure);

watch(
  () => props.description,
  async () => {
    expanded.value = false;
    await nextTick();
    measure();
  },
);

const showToggle = computed(() => expanded.value || overflowing.value);
const toggleLabel = computed(() => (expanded.value ? text.detail.readLess : text.detail.readMore));

const tagsExpanded = ref(false);
const hiddenCount = computed(() => Math.max(0, props.tags.length - VISIBLE_CHIPS));
</script>

<template>
  <section class="pt-4 max-desk:pt-3">
    <div v-if="description" data-expand>
      <p
        ref="descriptionEl"
        class="text-sm leading-relaxed text-muted"
        :class="!expanded && 'line-clamp-4'"
        data-description
      >
        {{ description }}
      </p>
      <button
        class="pt-1 text-ui font-medium text-accent-strong transition-colors hover:text-accent-text"
        type="button"
        data-read-more
        :hidden="!showToggle"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ toggleLabel }}
      </button>
    </div>
    <p v-else class="text-sm text-faint">{{ text.detail.noDescription }}</p>

    <ul v-if="tags.length > 0" class="flex flex-wrap items-center gap-1.5 pt-3 lg:gap-2" data-chips>
      <li v-if="ageRating">
        <AgeBadge :label="ageRating" />
      </li>
      <li
        v-for="(tag, index) in tags.slice(0, 3)"
        :key="`genre-${tag}`"
        :data-extra="index + 1 > VISIBLE_CHIPS ? '' : undefined"
        :hidden="index + 1 > VISIBLE_CHIPS"
      >
        <NuxtLink
          class="block select-none rounded-sm bg-surface-hover px-2.5 py-1 text-caption font-medium text-ink transition-colors hover:bg-line-strong lg:px-3 lg:py-1.5 lg:text-meta"
          :to="`/catalog?genre=${encodeURIComponent(tag)}`"
        >
          {{ tag }}
        </NuxtLink>
      </li>
      <li
        v-for="(tag, index) in tags.slice(3)"
        :key="`tag-${tag}`"
        :data-extra="index + 4 > VISIBLE_CHIPS ? '' : undefined"
        :hidden="index + 4 > VISIBLE_CHIPS && !tagsExpanded"
      >
        <NuxtLink
          class="block select-none rounded-sm bg-surface-hover px-2.5 py-1 text-caption font-medium text-muted transition-colors hover:bg-line-strong hover:text-ink lg:px-3 lg:py-1.5 lg:text-meta"
          :to="`/catalog?tag=${encodeURIComponent(tag)}`"
        >
          #{{ tag }}
        </NuxtLink>
      </li>
      <template v-if="hiddenCount > 0">
        <li data-chips-more-item :hidden="tagsExpanded">
          <button
            class="rounded-sm px-2.5 py-1 text-caption text-faint transition-colors hover:text-ink lg:px-3 lg:py-1.5 lg:text-meta"
            type="button"
            data-chips-more
            :aria-expanded="tagsExpanded"
            @click="tagsExpanded = true"
          >
            {{ text.detail.moreTags }} {{ hiddenCount }}
          </button>
        </li>
        <li data-chips-less-item :hidden="!tagsExpanded">
          <button
            class="rounded-sm px-2.5 py-1 text-caption text-faint transition-colors hover:text-ink lg:px-3 lg:py-1.5 lg:text-meta"
            type="button"
            data-chips-less
            @click="tagsExpanded = false"
          >
            {{ text.detail.lessTags }}
          </button>
        </li>
      </template>
    </ul>
  </section>
</template>
