<script setup lang="ts">
import Icon from "../Icon.vue";

withDefaults(
  defineProps<{
    title: string;
    icon?: string;
    href?: string;
    backHref?: string;
    backLabel?: string;
    id?: string;
    plainMobile?: boolean;
    island?: boolean;
    tone?: "light";
  }>(),
  { plainMobile: false, island: false },
);
</script>

<template>
  <section
    :id="id"
    class="flex flex-col overflow-hidden rounded-md bg-elevated"
    :class="[
      plainMobile && 'max-desk:overflow-visible max-desk:rounded-none max-desk:bg-transparent',
      island && 'desk:overflow-visible desk:rounded-none desk:bg-transparent',
      tone === 'light' &&
        'max-desk:-mx-4 max-desk:w-[calc(100%+2rem)] max-desk:overflow-visible max-desk:rounded-none max-desk:bg-elevated max-desk:pt-2 max-desk:pb-0',
    ]"
  >
    <header
      class="relative flex h-10 shrink-0 items-center justify-center gap-1.5 px-4 max-desk:h-8"
      :class="island && 'desk:h-9 desk:rounded-md desk:bg-elevated'"
    >
      <NuxtLink
        v-if="backHref"
        class="absolute left-3 inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-ui font-medium text-accent-strong transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent-strong focus-visible:outline-offset-2"
        :to="backHref"
      >
        <Icon name="arrow-left-linear" :size="15" />
        {{ backLabel }}
      </NuxtLink>
      <Icon v-if="icon" :name="icon" :size="16" class="text-accent" />
      <NuxtLink
        v-if="href"
        class="group/link inline-flex max-w-[75%] min-w-0 items-center gap-1"
        :to="href"
      >
        <h2 class="truncate text-subtitle font-semibold transition-colors group-hover/link:text-accent-text">
          {{ title }}
        </h2>
        <Icon
          v-if="icon !== 'user-bold'"
          name="alt-arrow-right-linear"
          :size="16"
          class="text-faint transition-colors group-hover/link:text-accent max-desk:absolute max-desk:top-1/2 max-desk:right-4 max-desk:-translate-y-1/2"
        />
      </NuxtLink>
      <h2 v-else class="truncate text-subtitle font-semibold" :class="island && 'desk:text-heading desk:font-bold'">
        {{ title }}
      </h2>
    </header>
    <div
      class="flex min-h-0 flex-1 flex-col px-4 pt-1 pb-2.5"
      :class="[plainMobile && 'max-desk:px-0 max-desk:pb-2', island && 'desk:px-0 desk:pt-3']"
    >
      <slot />
    </div>
  </section>
</template>
