<script setup lang="ts">
import type { DetailData } from "../../../shared/data/types";
import { mediaUrl } from "../../../shared/lib/media-url";
import { text } from "../../../shared/lib/text";
import DetailBanner from "./DetailBanner.vue";
import DetailCharacters from "./DetailCharacters.vue";
import DetailCrew from "./DetailCrew.vue";
import DetailIntro from "./DetailIntro.vue";
import DetailRatings from "./DetailRatings.vue";
import DetailPosterGrid from "./DetailPosterGrid.vue";
import DetailSidebar from "./DetailSidebar.vue";
import DetailSimilarRail from "./DetailSimilarRail.vue";
import DetailTitle from "./DetailTitle.vue";
import SidebarInfo from "./SidebarInfo.vue";

const props = defineProps<{
  detail: DetailData;
  slug: string;
  section?: string | null;
}>();

const route = useRoute();

const charactersOnly = computed(() => props.section === "characters");
const titleHref = computed(() =>
  mediaUrl(
    props.detail.id,
    props.detail.names.original,
    props.detail.names.en,
    props.detail.titleOriginal,
    props.detail.title,
  ),
);
const allCharactersHref = computed(() => `${titleHref.value}?section=characters#characters`);
const hasCharacters = computed(
  () => props.detail.mainChars.length > 0 || props.detail.sideChars.length > 0,
);

const scrollToCharacters = (): void => {
  if (route.hash !== "#characters") return;
  void nextTick(() => {
    requestAnimationFrame(() => document.getElementById("characters")?.scrollIntoView());
  });
};

onMounted(scrollToCharacters);
watch(() => route.hash, scrollToCharacters);
</script>

<template>
  <div class="detail-page pb-0 desk:pb-10">
    <div class="mx-auto max-w-6xl px-4 max-desk:-mx-4 max-desk:px-0">
      <DetailBanner
        :banner="detail.banner"
        :banner-original="detail.bannerOriginal"
        :poster="detail.poster"
      />

      <div class="detail-grid grid gap-x-5 gap-y-4 desk:grid-cols-[260px_minmax(0,1fr)] desk:gap-y-6">
        <DetailSidebar
          :title="detail.title"
          :title-original="detail.titleOriginal"
          :slug="slug"
          :poster="detail.poster"
          :poster-original="detail.posterOriginal"
          :rating="detail.rating"
          :total-episodes="detail.progress.total"
          :entry="detail.entry"
          :info="detail.info"
          :names="detail.names"
        >
          <template #ratings>
            <DetailRatings
              :ratings="detail.ratings"
              :external-ids="detail.externalIds"
              :kind="detail.kind"
            />
          </template>
        </DetailSidebar>

        <main class="min-w-0 max-desk:mt-3 max-desk:overflow-clip max-desk:rounded-t-xl max-desk:bg-elevated max-desk:px-4 max-desk:pb-5 desk:pt-6">
          <div
            class="hidden gap-4 desk:flex desk:items-start desk:justify-between"
          >
            <div class="min-w-0">
              <DetailTitle :title="detail.title" :title-original="detail.titleOriginal" />
            </div>
            <DetailRatings
              :ratings="detail.ratings"
              :external-ids="detail.externalIds"
              :kind="detail.kind"
              class="mt-1 shrink-0"
            />
          </div>

          <div class="desk:hidden">
            <SidebarInfo :info="detail.info" />
          </div>

          <DetailIntro
            :description="detail.description"
            :tags="detail.tags"
            :age-rating="detail.ageRating"
          />

          <template v-if="charactersOnly">
            <DetailCharacters
              v-if="hasCharacters"
              :main="detail.mainChars"
              :side="detail.sideChars"
              :limit="detail.mainChars.length + detail.sideChars.length"
              :back-href="titleHref"
              plain-mobile
            />
          </template>
          <template v-else>
            <DetailPosterGrid
              v-if="detail.related.length > 0"
              :title="text.detail.related"
              icon="book-bold"
              :items="detail.related"
              plain-mobile
            />
            <DetailSimilarRail
              v-if="detail.franchiseCards.length > 0"
              :title="text.detail.franchise"
              icon="git-branch-bold"
              :cards="detail.franchiseCards"
              plain-mobile
            />
            <DetailCharacters
              v-if="hasCharacters"
              :main="detail.mainChars"
              :side="detail.sideChars"
              :all-href="allCharactersHref"
              plain-mobile
              island
            />
            <DetailCharacters
              v-if="detail.staffCast.length > 0"
              :title="text.detail.staffCast"
              :main="detail.staffCast"
              :side="[]"
              :limit="6"
              plain-mobile
              island
            />
            <DetailCrew v-if="detail.staffCrew.length > 0" :groups="detail.staffCrew" />
            <DetailSimilarRail
              v-if="detail.similar.length > 0"
              :title="text.detail.similar"
              icon="layers-bold"
              :cards="detail.similar"
              plain-mobile
            />
          </template>
        </main>
      </div>
    </div>
  </div>
</template>
