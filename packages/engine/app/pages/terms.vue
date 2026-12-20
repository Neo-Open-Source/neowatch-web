<script setup lang="ts">
import { dataSources } from "../../shared/data/sources";
import { termsIntro, termsSections, termsUpdated, termsUpdatedAt } from "../../shared/data/terms";
import { text } from "../../shared/lib/text";
import Icon from "../components/Icon.vue";

useHead({
  title: text.pages.terms,
  meta: [{ name: "robots", content: "noindex" }],
});
</script>

<template>
  <section class="mx-auto max-w-3xl pb-10 desk:py-6">
    <h1
      class="pt-1 text-[22px] leading-none font-bold text-ink desk:pt-0 desk:text-heading desk:font-semibold"
    >
      {{ text.pages.terms }}
    </h1>
    <p class="mt-1 text-caption text-faint">
      <time :datetime="termsUpdatedAt">{{ termsUpdated }}</time>
    </p>
    <p class="mt-4 text-ui leading-relaxed text-ink">{{ termsIntro }}</p>

    <section v-for="(section, index) in termsSections" :key="index" class="mt-5">
      <h2 class="text-ui font-semibold text-ink">{{ section.heading }}</h2>
      <p
        v-for="clause in section.clauses"
        :key="clause.id"
        class="mt-1.5 flex gap-2 text-ui leading-relaxed text-muted"
      >
        <span class="shrink-0 text-faint">{{ clause.id }}</span>
        <span>{{ clause.text }}</span>
      </p>
    </section>

    <section class="mt-6">
      <h2 class="text-ui font-semibold text-ink">Источники данных</h2>
      <p class="mt-1.5 text-ui leading-relaxed text-muted">
        Метаданные, постеры и кадры приходят из сторонних источников. Права на материалы
        принадлежат их правообладателям.
      </p>
      <ul class="mt-2 flex flex-col gap-1.5">
        <li
          v-for="source in dataSources"
          :key="source.name"
          class="flex flex-wrap items-center gap-x-1"
        >
          <span class="flex w-6 shrink-0 items-center justify-center">
            <Icon :name="source.icon" :size="source.size ?? 20" class="text-faint" />
          </span>
          <span class="text-ui text-ink">{{ source.name }}</span>
          <span class="text-ui text-muted"> ({{ source.note }}): </span>
          <template v-for="(link, index) in source.links" :key="link.href">
            <a
              class="text-ui text-accent-strong hover:underline"
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ link.label }}
            </a>
            <span v-if="index < source.links.length - 1" class="text-ui text-muted">, </span>
          </template>
        </li>
      </ul>
    </section>
  </section>
</template>
