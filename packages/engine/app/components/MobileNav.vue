<script setup lang="ts">
import Icon from "./Icon.vue";

const site = useSite();
const route = useRoute();

const isActive = (href: string): boolean =>
  href === "/" ? route.path === "/" : route.path === href || route.path.startsWith(`${href}/`);
</script>

<template>
  <nav class="mobile-nav" :aria-label="site.title">
    <div class="mobile-nav__inner">
      <NuxtLink
        v-for="link in site.nav"
        :key="link.href"
        class="mobile-nav__item"
        :class="{ 'mobile-nav__item--active': isActive(link.href) }"
        :to="link.href"
        :aria-current="isActive(link.href) ? 'page' : undefined"
      >
        <Icon v-if="link.icon" :name="link.icon" :size="22" />
        <span>{{ link.label }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>
