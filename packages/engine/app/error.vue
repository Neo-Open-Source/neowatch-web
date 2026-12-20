<script setup lang="ts">
import type { NuxtError } from "#app";
import { text } from "../shared/lib/text";

const props = defineProps<{ error: NuxtError }>();

useHead({
  title: computed(() =>
    props.error.statusCode === 404 ? text.notFound.title : String(props.error.statusCode),
  ),
});
</script>

<template>
  <NuxtLayout>
    <section class="mx-auto max-w-2xl px-3 py-10">
      <template v-if="error.statusCode === 404">
        <h1 class="text-heading font-semibold text-ink">{{ text.notFound.heading }}</h1>
        <p class="mt-3 text-ui leading-relaxed text-muted">{{ text.notFound.body }}</p>
        <p class="mt-4 text-ui">
          <NuxtLink class="text-accent-strong hover:underline" to="/">
            {{ text.notFound.home }}
          </NuxtLink>
        </p>
      </template>
      <template v-else>
        <h1 class="text-heading font-semibold text-ink">{{ error.statusCode }}</h1>
        <p class="mt-3 text-ui leading-relaxed text-muted">{{ error.message }}</p>
        <p class="mt-4 text-ui">
          <NuxtLink class="text-accent-strong hover:underline" to="/">
            {{ text.notFound.home }}
          </NuxtLink>
        </p>
      </template>
    </section>
  </NuxtLayout>
</template>
