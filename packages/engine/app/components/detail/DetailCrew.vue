<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Panel from "../ui/Panel.vue";

defineProps<{ groups: { role: string; names: string[] }[] }>();

const LIMIT = 4;
const expanded = ref(new Set<string>());

const toggle = (role: string): void => {
  const next = new Set(expanded.value);
  if (next.has(role)) next.delete(role);
  else next.add(role);
  expanded.value = next;
};

const shown = (group: { role: string; names: string[] }): string[] =>
  expanded.value.has(group.role) ? group.names : group.names.slice(0, LIMIT);
</script>

<template>
  <Panel
    :title="text.detail.staffCrew"
    icon="user-circle-bold"
    class="mt-5"
    plain-mobile
    island
  >
    <ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <li
        v-for="group in groups"
        :key="group.role"
        class="min-w-0 rounded-md bg-surface px-3 py-2.5"
      >
        <p class="text-caption font-semibold tracking-wide text-accent-text uppercase">
          {{ group.role }}
        </p>
        <p class="mt-1 text-ui leading-snug text-ink">{{ shown(group).join(", ") }}</p>
        <button
          v-if="group.names.length > LIMIT"
          class="mt-1 text-caption font-medium text-muted transition-colors hover:text-ink"
          type="button"
          @click="toggle(group.role)"
        >
          {{
            expanded.has(group.role)
              ? text.detail.lessTags
              : `${text.detail.moreTags} ${group.names.length - LIMIT}`
          }}
        </button>
      </li>
    </ul>
  </Panel>
</template>
