<script setup lang="ts">
import type { EntryStatus } from "../../../shared/lib/entry-status";
import type { Entry } from "../../../shared/lib/detail/entry";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import DetailModal from "./DetailModal.vue";
import EntryDate from "./EntryDate.vue";
import EntryStatusSelect from "./EntryStatusSelect.vue";
import EntryStepper from "./EntryStepper.vue";

const props = defineProps<{
  title: string;
  totalEpisodes?: number | undefined;
  statuses: { key: EntryStatus; label: string }[];
  entry: Entry;
}>();

const emit = defineEmits<{
  save: [Entry];
  remove: [];
}>();

const open = defineModel<boolean>("open", { default: false });

const draft = reactive<Entry>({ ...props.entry });
const isPrivate = ref(false);

watch(open, (value) => {
  if (value) Object.assign(draft, props.entry);
});

const notesFilled = computed(() => draft.notes.length > 0);

const save = (): void => {
  draft.score = Math.min(10, Math.max(0, Number(draft.score) || 0));
  draft.eps = Math.max(0, Number(draft.eps) || 0);
  if (props.totalEpisodes) draft.eps = Math.min(draft.eps, props.totalEpisodes);
  draft.rewatch = Math.max(0, Number(draft.rewatch) || 0);
  emit("save", { ...draft });
  open.value = false;
};

const remove = (): void => {
  emit("remove");
  open.value = false;
};
</script>

<template>
  <DetailModal
    v-model:open="open"
    :title="title"
    :close-label="text.search.close"
    size="lg"
    scroll
  >
    <template #actions>
      <button
        class="grid size-8 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-ink focus-visible:bg-surface-hover focus-visible:text-ink focus-visible:outline-none aria-pressed:text-danger"
        type="button"
        :aria-label="text.card.bookmark"
        :aria-pressed="draft.favorite"
        data-entry-favorite
        @click="draft.favorite = !draft.favorite"
      >
        <Icon name="heart-bold" :size="16" />
      </button>
    </template>

    <div data-entry-dialog>
      <div class="grid grid-cols-3 gap-x-4 gap-y-4 max-desk:grid-cols-2 max-sm:grid-cols-1">
        <div>
          <span class="mb-1.5 block text-meta text-faint">{{ text.detail.status }}</span>
          <EntryStatusSelect
            :statuses="statuses"
            :value="draft.status"
            @update:value="draft.status = $event"
          />
        </div>
        <EntryStepper
          id="entry-eps-input"
          v-model="draft.eps"
          :label="text.detail.episodesSeen"
          :max="totalEpisodes"
        />
        <EntryStepper
          id="entry-score-input"
          v-model="draft.score"
          :label="text.detail.score"
          :max="10"
        />

        <EntryDate id="entry-start-input" v-model="draft.started" :label="text.detail.startDate" />
        <EntryDate
          id="entry-finish-input"
          v-model="draft.finished"
          :label="text.detail.finishDate"
        />
        <EntryStepper
          id="entry-rewatch-input"
          v-model="draft.rewatch"
          :label="text.detail.rewatches"
        />

        <div class="col-span-3 max-desk:col-span-2 max-sm:col-span-1">
          <label class="mb-1.5 block text-meta text-faint" for="entry-notes-input">
            {{ text.detail.notes }}
          </label>
          <textarea
            id="entry-notes-input"
            v-model="draft.notes"
            class="h-10 w-full resize-none overflow-hidden rounded-sm border border-line bg-field px-3 py-2.5 text-ui leading-relaxed text-ink outline-none transition-[height,border-color] duration-200 placeholder:text-faint focus:h-24 focus:border-line-strong data-[filled=true]:h-24"
            rows="1"
            :data-filled="notesFilled"
            :placeholder="text.detail.notesPlaceholder"
          />
        </div>
      </div>

      <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          class="flex h-11 shrink-0 items-center gap-2 rounded-sm px-3 text-ui font-medium text-danger transition-colors hover:bg-danger/10"
          type="button"
          data-entry-remove
          @click="remove"
        >
          <Icon name="trash-bin-trash-bold" :size="16" class="shrink-0" />
          {{ text.detail.delete }}
        </button>
        <label class="ms-auto flex shrink-0 cursor-pointer items-center gap-2 text-ui text-muted">
          <input v-model="isPrivate" class="size-4 accent-accent" type="checkbox" data-entry-private />
          <span>{{ text.detail.private }}</span>
        </label>
        <button
          class="flex h-11 shrink-0 items-center gap-2 rounded-sm bg-accent px-6 text-ui font-semibold text-on-accent transition-opacity hover:opacity-90"
          type="button"
          data-entry-save
          @click="save"
        >
          <Icon name="check-bold" :size="16" class="shrink-0" />
          {{ text.detail.save }}
        </button>
      </div>
    </div>
  </DetailModal>
</template>
