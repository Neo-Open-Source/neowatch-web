<script setup lang="ts">
const site = useSite();
const route = useRoute();

useHead({
  htmlAttrs: { style: accentStyle(site.accent) },
  titleTemplate: (chunk?: string) =>
    chunk && chunk !== site.title ? `${chunk}: ${site.title}` : site.title,
});
</script>

<template>
  <NuxtLayout>
    <NuxtLoadingIndicator />
    <NuxtPage :page-key="route.path" />
  </NuxtLayout>
</template>
