<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

withDefaults(defineProps<{ resetHref?: string }>(), { resetHref: "/catalog" });
</script>

<template>
  <div class="flex flex-col items-center gap-2 py-16 text-center">
    <Icon name="magnifier-linear" :size="28" class="text-faint" />
    <p class="text-ui font-medium text-ink">{{ text.states.empty }}</p>
    <p class="max-w-[24rem] text-meta text-muted">{{ text.states.emptyHint }}</p>
    <NuxtLink
      class="mt-1 inline-flex h-8 items-center rounded-sm px-2.5 text-ui font-medium text-accent-strong hover:bg-surface-hover"
      :to="resetHref"
    >
      {{ text.states.reset }}
    </NuxtLink>
  </div>
</template>
