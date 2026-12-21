<script setup lang="ts">
import type { DetailPayload } from "../../shared/lib/api/catalog";
import type { DetailData } from "../../shared/data/types";
import { toDetailData } from "../../shared/lib/detail/data";
import { imageSrc } from "../../shared/lib/image";
import { mediaId, mediaUrl } from "../../shared/lib/media-url";
import { text } from "../../shared/lib/text";
import DetailView from "../components/detail/DetailView.vue";

const route = useRoute();
const site = useSite();
const { active, sites } = useSites();

const slug = computed(() => String(route.params.slug ?? ""));
const id = computed(() => mediaId(slug.value));

const { data: payload, error, status } = await useAsyncData(
  () => `detail-${site.id}-${id.value ?? "none"}`,
  () =>
    id.value === undefined
      ? Promise.resolve(null)
      : $fetch<DetailPayload>("/api/detail", { query: { id: id.value } }),
);

if (error.value) {
  const statusCode = error.value.statusCode ?? 500;
  showError({
    statusCode,
    statusMessage: statusCode === 404 ? text.notFound.title : text.states.loadFailed,
  });
}
if (payload.value === null && status.value !== "pending") {
  showError({ statusCode: 404, statusMessage: text.notFound.title });
}

watch(error, (value) => {
  if (!value) return;
  const statusCode = value.statusCode ?? 500;
  showError({
    statusCode,
    statusMessage: statusCode === 404 ? text.notFound.title : text.states.loadFailed,
  });
});
watch(payload, (value) => {
  if (value === null && status.value !== "pending") {
    showError({ statusCode: 404, statusMessage: text.notFound.title });
  }
});

const detail = computed<DetailData | null>(() =>
  payload.value ? toDetailData(payload.value) : null,
);

const canonicalUrl = computed(() => {
  const value = detail.value;
  if (value === null) return null;
  return mediaUrl(value.id, value.names.original, value.names.en, value.titleOriginal, value.title);
});

const matchesRoute = computed(
  () => detail.value !== null && detail.value.id === id.value,
);

const redirectToCanonical = async (): Promise<void> => {
  const target = canonicalUrl.value;
  if (target === null || route.path === target) return;
  await navigateTo(`${target}${route.fullPath.slice(route.path.length)}`, {
    redirectCode: 308,
    replace: true,
  });
};

const currentPayload = payload.value;
if (currentPayload && currentPayload.site !== site.apiSite) {
  const target = canonicalUrl.value ?? route.path;
  const other = sites.find((item) => item.id === currentPayload.site);
  if (other !== undefined) {
    await navigateTo(`${other.origin.replace(/\/$/, "")}${target}${route.fullPath.slice(route.path.length)}`, {
      external: true,
      redirectCode: 302,
    });
  }
}

await redirectToCanonical();

watch([canonicalUrl, () => route.path], () => {
  if (matchesRoute.value) void redirectToCanonical();
});

const origin = computed(() => active.origin.replace(/\/$/, ""));
const pagePath = computed(() => slug.value.replace(/^\//, "").replace(/\/$/, ""));
const canonical = computed(() => `${origin.value}/${pagePath.value}`);

const title = computed(() => payload.value?.title ?? text.notFound.title);
const description = computed(
  () => `${payload.value?.description ?? site.description} ${text.seo.legalSuffix}`,
);
const image = computed(() => {
  const value = imageSrc(payload.value?.banner, "full");
  if (value === undefined || value === "") return undefined;
  return value.startsWith("http") ? value : `${origin.value}${value}`;
});
const og = computed<Record<string, string>>(() => ({
  "og:title": title.value,
  "og:description": description.value,
  "og:type": "website",
  "og:url": canonical.value,
  "og:site_name": site.title,
  "og:locale": "ru_RU",
  "twitter:card": image.value === undefined ? "summary" : "summary_large_image",
  ...(image.value === undefined ? {} : { "og:image": image.value, "twitter:image": image.value }),
}));

useHead(() => ({
  title: title.value,
  link: [{ rel: "canonical", href: canonical.value }],
  meta: [
    { name: "description", content: description.value },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    ...Object.entries(og.value).map(([key, content]) =>
      key.startsWith("twitter:")
        ? { name: key, content }
        : { property: key, content },
    ),
  ],
}));

const section = computed(() => {
  const value = route.query.section;
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
});
</script>

<template>
  <DetailView
    v-if="detail"
    :detail="detail"
    :slug="slug"
    :section="section"
  />
</template>
