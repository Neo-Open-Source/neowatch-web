<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { text } from "../../../shared/lib/text";
import type { WatchPage } from "../../../shared/lib/watch/page";
import WatchView from "../../components/watch/WatchView.vue";

definePageMeta({ layout: "watch" });

const route = useRoute();
const site = useSite();
const { active, sites } = useSites();

const first = (value: unknown): string | undefined => {
  const item = Array.isArray(value) ? value[0] : value;
  return typeof item === "string" && item !== "" ? item : undefined;
};

const slug = computed(() => {
  const value = route.params.slug;
  return (Array.isArray(value) ? value[0] : value) ?? "";
});

const query = computed(() => ({
  slug: slug.value,
  season: first(route.query.season),
  episode: first(route.query.episode),
  episodeFrom: first(route.query.episodeFrom),
}));

const { data, error } = await useAsyncData(
  () => `watch-${slug.value}`,
  () => $fetch<WatchPage>("/api/watch", { query: query.value }),
  { watch: [() => route.path, () => route.query] },
);

const page = computed(() => data.value ?? null);
const notFound = computed(() => error.value?.statusCode === 404);

if (page.value !== null && page.value.site !== site.apiSite) {
  const other = sites.find((item) => item.id === page.value?.site);
  if (other !== undefined) {
    await navigateTo(
      `${other.origin.replace(/\/$/, "")}/watch/${slug.value}${route.fullPath.slice(route.path.length)}`,
      { external: true, redirectCode: 302 },
    );
  }
}

watch(
  error,
  (value) => {
    if (!value || value.statusCode === 404) return;
    showError({
      statusCode: value.statusCode ?? 500,
      statusMessage: value.statusMessage ?? text.notFound.title,
    });
  },
  { immediate: true },
);

if (import.meta.server && notFound.value) {
  const event = useRequestEvent();
  if (event) setResponseStatus(event, 404);
}

const origin = computed(() => active.origin.replace(/\/$/, ""));
const canonical = computed(() => `${origin.value}/${slug.value}`);
const headTitle = computed(() => page.value?.title ?? site.title);
const description = computed(
  () => `${page.value?.description || site.description} ${text.seo.legalSuffix}`,
);
const image = computed(() => {
  const value = imageSrc(page.value?.banner, "full");
  if (value === undefined || value === "") return undefined;
  return value.startsWith("http") ? value : `${origin.value}${value}`;
});
const og = computed<Record<string, string>>(() => ({
  "og:title": headTitle.value,
  "og:description": description.value,
  "og:type": "website",
  "og:url": canonical.value,
  "og:site_name": site.title,
  "og:locale": "ru_RU",
  "twitter:card": image.value === undefined ? "summary" : "summary_large_image",
  ...(image.value === undefined ? {} : { "og:image": image.value, "twitter:image": image.value }),
}));

useHead(() => ({
  title: headTitle.value,
  link: [{ rel: "canonical", href: canonical.value }],
  meta: [
    { name: "description", content: description.value },
    { name: "robots", content: "noindex, follow" },
    ...Object.entries(og.value).map(([key, content]) =>
      key.startsWith("twitter:") ? { name: key, content } : { property: key, content },
    ),
  ],
}));
</script>

<template>
  <section v-if="notFound" class="mx-auto max-w-page px-4 py-16 text-center">
    <p class="text-subtitle font-semibold text-ink">{{ text.detail.notFound }}</p>
    <NuxtLink class="mt-3 inline-flex text-ui text-accent hover:underline" to="/catalog">
      {{ text.detail.toCatalog }}
    </NuxtLink>
  </section>
  <WatchView
    v-else-if="page"
    :key="`${page.slug}:${page.season}:${page.episode}`"
    v-bind="page"
  />
</template>
