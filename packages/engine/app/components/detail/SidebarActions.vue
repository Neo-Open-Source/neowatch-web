<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";

defineProps<{ favorite: boolean }>();

const emit = defineEmits<{
  favorite: [];
  edit: [];
  comments: [];
}>();

const buttonClass = "grid h-10 flex-1 place-items-center text-muted transition-colors hover:bg-surface-hover";
const notified = ref(false);
</script>

<template>
  <div class="flex items-center border-b border-line rounded-t-md overflow-hidden">
    <button
      :class="[buttonClass, notified && 'text-accent']"
      type="button"
      :aria-label="text.detail.favorite"
      :title="text.detail.favorite"
      :aria-pressed="notified"
      data-notify-button
      @click="notified = !notified"
    >
      <Icon name="bell-bold" :size="17" />
    </button>
    <button
      :class="buttonClass"
      type="button"
      :aria-label="text.detail.openEdit"
      :title="text.detail.openEdit"
      data-edit-button
      @click="emit('edit')"
    >
      <Icon name="align-left-bold" :size="17" />
    </button>
    <button
      :class="buttonClass"
      type="button"
      :aria-label="text.detail.comment"
      :title="text.detail.comment"
      data-comments-button
      @click="emit('comments')"
    >
      <Icon name="chat-round-dots-bold" :size="17" />
    </button>
    <button
      :class="[buttonClass, 'aria-pressed:text-danger']"
      type="button"
      :aria-label="text.detail.like"
      :title="text.detail.like"
      :aria-pressed="favorite"
      data-entry-like
      @click="emit('favorite')"
    >
      <Icon name="heart-bold" :size="17" />
    </button>
  </div>
</template>
