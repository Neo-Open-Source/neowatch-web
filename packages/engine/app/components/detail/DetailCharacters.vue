<script setup lang="ts">
import type { DetailCharacter } from "../../../shared/data/types";
import { imageSrc } from "../../../shared/lib/image";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import Panel from "../ui/Panel.vue";

const props = withDefaults(
  defineProps<{
    main: DetailCharacter[];
    side: DetailCharacter[];
    limit?: number;
    allHref?: string | undefined;
    backHref?: string | undefined;
    plainMobile?: boolean | undefined;
    island?: boolean | undefined;
    title?: string | undefined;
  }>(),
  { limit: 6, plainMobile: false, island: false, title: undefined },
);

const characters = computed(() => [...props.main, ...props.side].slice(0, props.limit));
const hiddenCount = computed(
  () => props.main.length + props.side.length - characters.value.length,
);
</script>

<template>
  <Panel
    :title="title ?? text.detail.characters"
    icon="user-bold"
    :back-href="backHref"
    :back-label="backHref ? text.detail.backToTitle : undefined"
    id="characters"
    class="mt-5"
    :plain-mobile="plainMobile"
    :island="island"
  >
    <ul class="grid gap-2 lg:grid-cols-2">
      <li
        v-for="(char, index) in characters"
        :key="`${char.name}-${index}`"
        class="flex h-16 overflow-hidden rounded-md bg-surface"
        :class="char.va && 'divide-x divide-line'"
      >
        <div class="flex min-w-0 flex-[1.1] items-center">
          <img
            v-if="char.image"
            class="aspect-[5/7] h-full shrink-0 object-cover"
            :src="imageSrc(char.image, 'thumb')"
            :data-fallback="imageSrc(char.imageOriginal, 'full')"
            alt=""
            width="44"
            height="64"
            loading="lazy"
            decoding="async"
          />
          <span v-else class="aspect-[5/7] h-full shrink-0 bg-skeleton" />
          <div class="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-2.5">
            <span class="line-clamp-2 text-caption font-semibold leading-[1.25] text-ink">
              {{ char.name }}
            </span>
            <span v-if="char.role" class="line-clamp-2 text-micro leading-[1.15] text-faint">
              {{ char.role }}
            </span>
          </div>
        </div>
        <div
          v-if="char.va"
          class="flex min-w-0 flex-[0.9] items-center border-s border-line"
        >
          <img
            v-if="char.vaImage"
            class="aspect-[5/7] h-full shrink-0 object-cover"
            :src="imageSrc(char.vaImage, 'thumb')"
            :data-fallback="imageSrc(char.vaImageOriginal, 'full')"
            alt=""
            width="44"
            height="64"
            loading="lazy"
            decoding="async"
          />
          <span class="line-clamp-2 px-2.5 text-caption leading-[1.25] text-muted">
            {{ char.va }}
          </span>
        </div>
      </li>
    </ul>

    <NuxtLink
      v-if="hiddenCount > 0 && allHref"
      class="mt-3 inline-flex self-start items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-ui font-medium text-accent-strong transition-colors hover:bg-surface-hover"
      :to="allHref"
    >
      {{ text.detail.moreCharacters }} {{ hiddenCount }} {{ text.detail.moreCharactersLabel }}
      <Icon name="alt-arrow-right-bold" :size="13" />
    </NuxtLink>
  </Panel>
</template>
