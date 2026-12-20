<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

const props = defineProps<{
  id: string;
  label: string;
  max?: number | undefined;
}>();

const value = defineModel<number>({ default: 0 });

const clamp = (raw: number): number => {
  const next = Math.max(0, raw);
  return props.max !== undefined && props.max > 0 ? Math.min(next, props.max) : next;
};

const step = (delta: number): void => {
  value.value = clamp((Number(value.value) || 0) + delta);
};
</script>

<template>
  <div>
    <label class="mb-1.5 block text-meta text-faint" :for="id">{{ label }}</label>
    <div
      class="flex h-10 items-stretch overflow-hidden rounded-sm border border-line bg-field transition-colors focus-within:border-line-strong"
      data-stepper
    >
      <input
        :id="id"
        v-model.number="value"
        class="w-full min-w-0 appearance-none border-0 bg-transparent px-3 text-ui text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        type="number"
        min="0"
        :max="max"
      />
      <div class="flex w-8 shrink-0 flex-col border-l border-line">
        <button
          class="flex flex-1 items-center justify-center text-muted transition-colors hover:bg-surface-hover hover:text-ink active:bg-line"
          type="button"
          data-step-up
          :aria-label="`${label}: ${text.detail.epsPlus}`"
          @click="step(1)"
        >
          <Icon name="alt-arrow-up-bold" :size="13" />
        </button>
        <button
          class="flex flex-1 items-center justify-center border-t border-line text-muted transition-colors hover:bg-surface-hover hover:text-ink active:bg-line"
          type="button"
          data-step-down
          :aria-label="`${label}: ${text.detail.epsMinus}`"
          @click="step(-1)"
        >
          <Icon name="alt-arrow-down-bold" :size="13" />
        </button>
      </div>
    </div>
  </div>
</template>
