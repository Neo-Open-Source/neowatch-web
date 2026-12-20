<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = withDefaults(
  defineProps<{
    current: string;
    basePath?: string;
    defaultSort?: string;
    variant?: "inline" | "chip";
  }>(),
  { basePath: "/catalog", variant: "inline" },
);

const route = useRoute();
const keys = Object.keys(text.sorts);

const hrefFor = (key: string): string => {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(route.query)) {
    if (Array.isArray(value)) {
      for (const item of value) if (item !== null) params.append(name, item);
    } else if (value !== null && value !== undefined) {
      params.set(name, value);
    }
  }
  if (props.defaultSort && key === props.defaultSort) params.delete("sort");
  else params.set("sort", key);
  const qs = params.toString();
  return qs ? `${props.basePath}?${qs}` : props.basePath;
};
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      class="inline-flex shrink-0 items-center gap-1.5 transition-colors"
      :class="
        variant === 'chip'
          ? 'h-9 rounded-md bg-elevated px-3 text-meta font-semibold text-ink hover:bg-surface-hover'
          : 'rounded-sm px-1.5 py-1 text-meta font-semibold text-accent-text hover:bg-surface-hover'
      "
    >
      <Icon name="sort-bold" :size="15" />
      {{ text.sorts[current as keyof typeof text.sorts] }}
      <Icon name="alt-arrow-down-bold" :size="12" />
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent
        class="z-menu w-48 rounded-md border border-line bg-panel p-1 shadow-panel"
        :side-offset="4"
        align="end"
      >
        <DropdownMenuItem v-for="key in keys" :key="key" as-child>
          <NuxtLink
            class="flex items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-ui font-medium text-muted transition-colors hover:bg-surface-hover hover:text-ink aria-[current=page]:text-ink"
            :to="hrefFor(key)"
            :aria-current="key === current ? 'page' : undefined"
          >
            {{ text.sorts[key as keyof typeof text.sorts] }}
            <Icon v-if="key === current" name="check-bold" :size="14" class="text-accent" />
          </NuxtLink>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
