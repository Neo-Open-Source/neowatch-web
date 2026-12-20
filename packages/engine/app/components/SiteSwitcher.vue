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

withDefaults(defineProps<{ compact?: boolean; alignOffset?: number }>(), {
  compact: false,
  alignOffset: 0,
});

const { sites, current, active } = useSites();
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      class="group inline-flex h-8 items-center gap-1.5 rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-ink data-[state=open]:bg-surface-hover data-[state=open]:text-ink"
      :class="compact ? 'px-1.5' : 'px-2'"
      :aria-label="`${text.sites.switch}: ${active.title}`"
    >
      <span v-if="!compact" class="text-ui font-semibold">{{ active.title }}</span>
      <Icon
        name="alt-arrow-down-linear"
        :size="16"
        class="text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
      />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="z-menu m-0 min-w-52 rounded-lg bg-elevated p-1.5 shadow-panel"
        :side-offset="6"
        :align-offset="alignOffset"
        align="start"
        :aria-label="text.sites.switch"
      >
        <DropdownMenuItem v-for="site in sites" :key="site.id" as-child>
          <a
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-ui text-muted transition-colors hover:bg-surface-hover hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            :href="site.origin"
            :aria-current="site.id === current ? 'page' : undefined"
          >
            <Icon
              :name="site.id === 'neowatch' ? 'widget-bold' : 'play-bold'"
              :size="16"
              class="shrink-0 text-faint"
            />
            <span class="min-w-0 flex-1 truncate">{{ site.title }}</span>
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
