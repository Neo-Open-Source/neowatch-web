<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import { text } from "../../shared/lib/text";
import Icon from "./Icon.vue";
import ThemeControl from "./ui/ThemeControl.vue";

interface MenuUser {
  username: string;
  displayName?: string;
  avatar?: string | null;
}

const props = withDefaults(defineProps<{ user?: MenuUser | null }>(), { user: null });

const site = useSite();

const account = computed(() => (site.features.account ? props.user : null));
const name = computed(() =>
  account.value ? account.value.displayName || account.value.username : text.nav.profile,
);
const avatarSrc = computed(() => (account.value ? account.value.avatar || "/default_avatar.jpg" : null));

const items = computed(() =>
  account.value
    ? [
        { href: `/user/${account.value.username}`, icon: "user-bold", label: text.nav.profile },
        { href: "/favorites", icon: "heart-bold", label: text.nav.favorites },
        { href: "/notifications", icon: "bell-bold", label: text.nav.notifications },
        { href: "/history", icon: "clock-circle-bold", label: text.home.history },
      ]
    : [],
);
</script>

<template>
  <div class="relative shrink-0">
    <DropdownMenuRoot>
      <DropdownMenuTrigger
        class="relative z-menu hidden h-hit items-center gap-1 rounded-md px-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-ink desk:flex"
        :aria-label="name"
      >
        <img
          v-if="avatarSrc"
          class="size-7 rounded-md bg-surface object-cover"
          :src="avatarSrc"
          alt=""
          width="28"
          height="28"
          decoding="async"
        />
        <Icon v-else name="user-bold" :size="18" />
        <Icon name="alt-arrow-down-bold" :size="12" class="text-faint" />
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          class="z-menu min-w-64 max-w-[calc(100vw-2rem)] rounded-lg bg-elevated p-1.5 shadow-panel"
          :side-offset="6"
          align="end"
        >
          <DropdownMenuItem v-for="item in items" :key="item.href" as-child>
            <NuxtLink
              class="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-ui text-ink transition-colors select-none hover:bg-surface-hover"
              :to="item.href"
            >
              <Icon :name="item.icon" :size="16" class="text-muted" />
              {{ item.label }}
            </NuxtLink>
          </DropdownMenuItem>

          <DropdownMenuItem v-if="!account" disabled>
            <span
              class="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-ui text-faint select-none"
            >
              <Icon name="user-bold" :size="16" />
              {{ text.nav.signIn }}
            </span>
          </DropdownMenuItem>

          <div class="mx-3 my-1.5 h-px bg-line/60" role="separator" />

          <DropdownMenuItem v-if="site.features.settings" as-child>
            <NuxtLink
              class="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-ui text-ink transition-colors select-none hover:bg-surface-hover"
              to="/settings"
            >
              <Icon name="settings-bold" :size="16" class="text-muted" />
              {{ text.nav.settings }}
            </NuxtLink>
          </DropdownMenuItem>
          <DropdownMenuItem v-else disabled>
            <span
              class="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-ui text-faint select-none"
            >
              <Icon name="settings-bold" :size="16" />
              {{ text.nav.settings }}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem class="p-0" @select.prevent>
            <ThemeControl class="w-full" />
          </DropdownMenuItem>

          <template v-if="account">
            <div class="mx-3 my-1.5 h-px bg-line/60" role="separator" />
            <DropdownMenuItem as-child>
              <form method="post" action="/auth/logout">
                <button
                  class="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-ui text-danger transition-colors select-none hover:bg-surface-hover"
                  type="submit"
                >
                  <Icon name="log-out" :size="16" />
                  {{ text.nav.signOut }}
                </button>
              </form>
            </DropdownMenuItem>
          </template>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  </div>
</template>
