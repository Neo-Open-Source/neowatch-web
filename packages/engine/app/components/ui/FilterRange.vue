<script setup lang="ts">
const props = defineProps<{ label: string; from: string; to: string }>();
const emit = defineEmits<{ change: [from: string, to: string] }>();

const localFrom = ref(props.from);
const localTo = ref(props.to);

watch(
  () => [props.from, props.to] as const,
  ([from, to]) => {
    localFrom.value = from;
    localTo.value = to;
  },
);

const commit = (): void => emit("change", localFrom.value, localTo.value);
</script>

<template>
  <div class="py-3.5">
    <p class="pb-2.5 text-ui font-semibold text-ink">{{ label }}</p>
    <div class="flex items-center gap-2">
      <input
        v-model="localFrom"
        class="h-10 w-full rounded-sm bg-field px-3 text-ui text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-line-strong"
        type="number"
        min="1900"
        max="2100"
        placeholder="1900"
        :aria-label="`${label} от`"
        @change="commit"
      />
      <span class="text-meta text-faint">-</span>
      <input
        v-model="localTo"
        class="h-10 w-full rounded-sm bg-field px-3 text-ui text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-line-strong"
        type="number"
        min="1900"
        max="2100"
        placeholder="2026"
        :aria-label="`${label} до`"
        @change="commit"
      />
    </div>
  </div>
</template>
