<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string;
    size?: number | string;
    pack?: string | undefined;
  }>(),
  { size: 20, pack: undefined },
);

const icons = import.meta.glob<string>("../assets/icons/{sources,solar,mingcute}/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

const pack = useIconPack();

const svg = computed(() => {
  const preferred = props.pack ?? pack.value;
  const raw =
    icons[`../assets/icons/sources/${props.name}.svg`] ??
    icons[`../assets/icons/${preferred}/${props.name}.svg`] ??
    icons[`../assets/icons/solar/${props.name}.svg`];
  if (raw === undefined) return "";
  return raw.replace(/<svg([^>]*)>/, (_match, attrs: string) => {
    const cleaned = attrs.replace(/\s(?:width|height)="[^"]*"/g, "");
    return `<svg${cleaned} width="100%" height="100%">`;
  });
});

const box = computed(() => (typeof props.size === "number" ? `${props.size}px` : props.size));
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center"
    :style="{ width: box, height: box }"
    aria-hidden="true"
    v-html="svg"
  />
</template>
