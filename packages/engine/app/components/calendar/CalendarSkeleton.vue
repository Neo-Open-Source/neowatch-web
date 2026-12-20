<template>
  <ul
    class="mt-4 grid grid-cols-4 gap-x-2 gap-y-4 border-t border-line px-4 pt-3 desk:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] desk:gap-x-3 desk:gap-y-5 desk:px-0"
  >
    <li v-for="index in 12" :key="index" class="min-w-0">
      <div class="relative aspect-[5/7] overflow-hidden rounded-sm bg-skeleton desk:rounded-poster">
        <span
          class="absolute bottom-1.5 left-1.5 h-[22px] w-16 animate-pulse rounded-sm bg-skeleton-strong"
        />
      </div>
      <div
        class="mt-1.5 h-2.5 w-4/5 animate-pulse rounded-sm bg-skeleton-strong desk:mt-2 desk:h-3"
      />
      <div
        class="mt-1 h-2 w-1/2 animate-pulse rounded-sm bg-skeleton-strong desk:mt-1.5 desk:h-2.5"
      />
    </li>
  </ul>
</template>
