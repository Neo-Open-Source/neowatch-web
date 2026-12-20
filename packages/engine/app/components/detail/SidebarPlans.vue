<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import { statusColor, type EntryStatus } from "../../../shared/lib/entry-status";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = defineProps<{
  statuses: { key: EntryStatus; label: string }[];
  status: EntryStatus | null;
}>();

const emit = defineEmits<{
  "update:status": [EntryStatus];
  edit: [];
  remove: [];
}>();

const site = useSite();

const label = computed(() =>
  props.status === null ? text.detail.plan : text.entry[props.status],
);
</script>

<template>
  <div class="relative">
    <DropdownMenuRoot>
      <DropdownMenuTrigger
        id="plans-button"
        class="group flex h-9 w-full items-center gap-2.5 rounded-b-sm px-2.5 text-ui font-medium text-muted transition-colors hover:bg-surface-hover hover:text-ink"
        type="button"
      >
        <Icon v-if="status === null" name="add-bold" :size="17" class="shrink-0" />
        <Icon
          v-else
          name="bookmark-bold"
          :size="17"
          class="shrink-0"
          :class="status === null ? undefined : statusColor[status]"
        />
        <span class="truncate text-start" :class="status && statusColor[status]">{{ label }}</span>
        <Icon
          name="alt-arrow-down-bold"
          :size="15"
          class="ms-auto shrink-0 transition-transform group-aria-expanded:rotate-180"
        />
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          align="start"
          :side-offset="4"
          class="z-menu flex w-[var(--reka-dropdown-menu-trigger-width)] flex-col overflow-hidden rounded-md border border-line bg-panel p-1 shadow-panel data-[state=open]:animate-pop-in"
        >
          <template v-if="site.features.entries">
            <DropdownMenuItem
              v-for="option in statuses"
              :key="option.key"
              class="w-full whitespace-nowrap rounded-sm px-2.5 py-1.5 text-start text-ui font-medium text-muted transition-colors outline-none data-highlighted:bg-surface-hover data-highlighted:text-ink"
              :class="status === option.key && 'text-ink'"
              @select="emit('update:status', option.key)"
            >
              {{ option.label }}
            </DropdownMenuItem>
            <DropdownMenuItem
              class="mt-1 flex w-full items-center gap-2 whitespace-nowrap rounded-sm border-t border-line px-2.5 pt-2 pb-1.5 text-start text-ui font-medium text-muted transition-colors outline-none data-highlighted:bg-surface-hover data-highlighted:text-ink"
              @select="emit('edit')"
            >
              <Icon name="pen-bold" :size="14" class="shrink-0" />
              {{ text.detail.openEdit }}
            </DropdownMenuItem>
            <DropdownMenuItem
              v-if="status !== null"
              class="flex w-full items-center gap-2 whitespace-nowrap rounded-sm px-2.5 pt-1 pb-1.5 text-start text-ui font-medium text-danger transition-colors outline-none data-highlighted:bg-surface-hover"
              @select="emit('remove')"
            >
              <Icon name="trash-bin-trash-bold" :size="14" class="shrink-0" />
              {{ text.detail.planRemove }}
            </DropdownMenuItem>
          </template>
          <p v-else class="flex items-center gap-2 px-2.5 py-2 text-ui font-medium text-muted">
            <Icon name="info-circle-bold" :size="16" class="shrink-0 text-gold" />
            {{ text.detail.featureInDevelopment }}
          </p>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  </div>
</template>
