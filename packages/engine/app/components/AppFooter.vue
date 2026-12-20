<script setup lang="ts">
import { text } from "../../shared/lib/text";
import Icon from "./Icon.vue";
import NeoLogo from "./NeoLogo.vue";

const site = useSite();
const year = new Date().getFullYear();
const buildId = useRuntimeConfig().app.buildId;

const internal = [
  { label: text.nav.catalog, href: "/catalog", icon: "widget-bold" },
  { label: text.nav.calendar, href: "/calendar", icon: "calendar-bold" },
  { label: text.nav.collections, href: "/collections", icon: "bookmark-square-bold" },
];

const groups = computed(() => [
  {
    title: text.footer.ecosystem,
    links: [
      ...(site.features.blog
        ? [{ label: text.footer.blog, href: "https://blog.neome.uk", icon: "book-bold" }]
        : []),
      { label: text.footer.api, href: "https://api.neome.uk", icon: "code-bold" },
      ...(site.features.account
        ? [{ label: text.footer.id, href: "https://id.neome.uk", icon: "user-circle-bold" }]
        : []),
    ],
  },
  {
    title: text.footer.community,
    links: [
      { label: text.footer.telegram, href: "https://t.me/neomovies_news", icon: "plane-bold" },
      { label: text.footer.source, href: "https://git.neome.uk/Neo", icon: "git-branch-bold" },
    ],
  },
  {
    title: text.footer.legal,
    links: [
      ...(site.features.about
        ? [{ label: text.footer.about, href: "/about", icon: "info-circle-bold" }]
        : []),
      { label: text.footer.tos, href: "/terms", icon: "file-text-bold" },
      ...(site.features.privacy
        ? [{ label: text.footer.privacy, href: "https://id.neome.uk/privacy", icon: "shield-bold" }]
        : []),
    ],
  },
]);

const isExternal = (href: string): boolean => href.startsWith("http");
</script>

<template>
  <footer class="bg-elevated">
    <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <div class="flex flex-wrap items-start gap-x-6 gap-y-5 sm:gap-x-8 sm:gap-y-6">
        <div class="w-full sm:w-auto">
          <NuxtLink class="inline-flex transition-opacity hover:opacity-80" to="/" :aria-label="site.title">
            <NeoLogo />
          </NuxtLink>
          <nav class="mt-4 hidden flex-col gap-1.5 sm:flex" :aria-label="site.title">
            <NuxtLink
              v-for="item in internal"
              :key="item.href"
              class="flex items-center gap-2 text-ui text-muted transition-colors hover:text-accent-text"
              :to="item.href"
            >
              <Icon :name="item.icon" :size="16" class="text-faint" />
              {{ item.label }}
            </NuxtLink>
          </nav>
        </div>

        <div v-for="group in groups" :key="group.title">
          <h3 class="pb-2 text-caption font-semibold text-ink">{{ group.title }}</h3>
          <ul class="flex flex-col gap-1.5">
            <li v-for="link in group.links" :key="link.href">
              <a
                class="flex items-center gap-2 text-ui text-muted transition-colors hover:text-accent-text"
                :href="link.href"
                :target="isExternal(link.href) ? '_blank' : undefined"
                :rel="isExternal(link.href) ? 'noopener noreferrer' : undefined"
              >
                <Icon :name="link.icon" :size="16" class="text-faint" />
                {{ link.label }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="bg-footer-bottom">
      <div
        class="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-caption text-faint sm:flex-row sm:items-center sm:justify-between"
      >
        <span>© 2024–{{ year }} {{ text.footer.copyright }}</span>
        <span>{{ site.title }}<template v-if="buildId"> · {{ text.footer.build }} {{ buildId }}</template></span>
      </div>
    </div>
  </footer>
</template>
