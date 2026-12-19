<script setup lang="ts">
/**
 * Yatay kaydırmalı şerit: ürün vitrini, yayınevi logoları, kampanya kartları.
 * CSS scroll-snap kullanır (dokunmatikte doğal kaydırma); masaüstünde ok düğmeleri ve
 * nokta sayfalama eklenir. Öğeler varsayılan slot ile verilir, her biri bir "slide" olur.
 */
interface Props {
  /** Ekranda görünen öğe sayısı: mobil / tablet / masaüstü */
  perView?: [number, number, number]
  gap?: string
  /** Erişilebilir bölge adı, ör. "Çok satanlar" */
  label: string
  showDots?: boolean
  showArrows?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  perView: () => [2, 3, 5],
  gap: 'var(--space-4)',
  showDots: true,
  showArrows: true,
})

const track = ref<HTMLElement | null>(null)
const pageCount = ref(1)
const currentPage = ref(0)
const atStart = ref(true)
const atEnd = ref(false)

function measure(): void {
  const el = track.value
  if (!el) return
  pageCount.value = Math.max(1, Math.ceil((el.scrollWidth - 1) / el.clientWidth))
  currentPage.value = Math.min(pageCount.value - 1, Math.round(el.scrollLeft / el.clientWidth))
  atStart.value = el.scrollLeft <= 1
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
}

function scrollByPage(direction: 1 | -1): void {
  const el = track.value
  if (el) el.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' })
}

function goTo(page: number): void {
  const el = track.value
  if (el) el.scrollTo({ left: page * el.clientWidth, behavior: 'smooth' })
}

let observer: ResizeObserver | null = null
onMounted(() => {
  measure()
  if (track.value) {
    observer = new ResizeObserver(measure)
    observer.observe(track.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())

const styleVars = computed(() => ({
  '--per-view-mobile': props.perView[0],
  '--per-view-tablet': props.perView[1],
  '--per-view-desktop': props.perView[2],
  '--track-gap': props.gap,
}))
</script>

<template>
  <section class="carousel-track" :aria-label="label" aria-roledescription="kaydırıcı" :style="styleVars">
    <div ref="track" class="carousel-track__viewport" tabindex="0" @scroll.passive="measure">
      <slot />
    </div>

    <template v-if="showArrows && pageCount > 1">
      <button
        type="button"
        class="carousel-track__arrow carousel-track__arrow--prev"
        aria-label="Önceki"
        :disabled="atStart"
        @click="scrollByPage(-1)"
      >
        <AppIcon name="chevron-left" :size="20" />
      </button>
      <button
        type="button"
        class="carousel-track__arrow carousel-track__arrow--next"
        aria-label="Sonraki"
        :disabled="atEnd"
        @click="scrollByPage(1)"
      >
        <AppIcon name="chevron-right" :size="20" />
      </button>
    </template>

    <div v-if="showDots && pageCount > 1" class="carousel-track__dots">
      <button
        v-for="p in pageCount"
        :key="p"
        type="button"
        class="carousel-track__dot"
        :class="{ 'carousel-track__dot--active': p - 1 === currentPage }"
        :aria-label="`${p}. sayfa`"
        :aria-current="p - 1 === currentPage ? 'true' : undefined"
        @click="goTo(p - 1)"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.carousel-track {
  --per-view: var(--per-view-mobile);
  position: relative;

  @include tablet {
    --per-view: var(--per-view-tablet);
  }

  @include desktop {
    --per-view: var(--per-view-desktop);
  }

  &__viewport {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: calc((100% - (var(--per-view) - 1) * var(--track-gap)) / var(--per-view));
    gap: var(--track-gap);
    // Kart gölgeleri kesilmesin
    padding: var(--space-2) 2px var(--space-3);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    outline-offset: 2px;

    &::-webkit-scrollbar {
      display: none;
    }

    > :deep(*) {
      scroll-snap-align: start;
      min-width: 0;
    }
  }

  &__arrow {
    position: absolute;
    top: 50%;
    z-index: 1;
    display: none;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 50%;
    background: var(--color-bg);
    box-shadow: var(--shadow-header-btn);
    color: var(--color-primary);
    transform: translateY(-50%);

    &:disabled {
      opacity: 0;
      pointer-events: none;
    }

    &--prev {
      left: -14px;
    }

    &--next {
      right: -14px;
    }

    @include tablet {
      display: grid;
    }
  }

  &__dots {
    display: flex;
    justify-content: center;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  &__dot {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: var(--color-border-strong);
    transition: width 0.2s;

    &--active {
      width: 24px;
      background: var(--color-primary);
    }
  }
}
</style>
