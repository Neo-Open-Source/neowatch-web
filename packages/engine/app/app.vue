<script setup lang="ts">
const site = useSite();

useHead({
  htmlAttrs: { style: accentStyle(site.accent) },
  titleTemplate: (chunk?: string) =>
    chunk && chunk !== site.title ? `${chunk}: ${site.title}` : site.title,
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
