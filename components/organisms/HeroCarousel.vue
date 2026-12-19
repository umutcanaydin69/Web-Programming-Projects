<script setup lang="ts">
import type { Banner } from '~/types'

/**
 * Ana sayfa banner kaydırıcısı. 6 sn'de bir otomatik geçer; fare üzerindeyken, odak içerideyken
 * veya kullanıcı "hareketi azalt" tercih ettiyse durur. Mobilde dikey banner görseli kullanılır.
 */
interface Props {
  banners: Banner[]
  interval?: number
}

const props = withDefaults(defineProps<Props>(), { interval: 6000 })

const current = ref(0)
const paused = ref(false)
const count = computed(() => props.banners.length)

function go(index: number): void {
  if (!count.value) return
  current.value = (index + count.value) % count.value
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!paused.value && !document.hidden) go(current.value + 1)
  }, props.interval)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section
    v-if="count"
    class="hero-carousel"
    aria-roledescription="kaydırıcı"
    aria-label="Öne çıkan kampanyalar"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="hero-carousel__track" :style="{ transform: `translateX(-${current * 100}%)` }">
      <div
        v-for="(b, i) in banners"
        :key="b.id"
        class="hero-carousel__slide"
        role="group"
        aria-roledescription="slayt"
        :aria-label="`${i + 1} / ${count}: ${b.title}`"
        :aria-hidden="i !== current"
        :inert="i !== current || undefined"
      >
        <NuxtLink :to="b.href" class="hero-carousel__link">
          <picture>
            <source media="(max-width: 767px)" :srcset="b.imageMobile" />
            <img
              :src="b.image"
              :alt="`${b.title}: ${b.subtitle}`"
              class="hero-carousel__img"
              :loading="i === 0 ? 'eager' : 'lazy'"
              :fetchpriority="i === 0 ? 'high' : undefined"
            />
          </picture>
        </NuxtLink>
      </div>
    </div>

    <template v-if="count > 1">
      <button type="button" class="hero-carousel__arrow hero-carousel__arrow--prev" aria-label="Önceki slayt" @click="go(current - 1)">
        <AppIcon name="chevron-left" :size="22" />
      </button>
      <button type="button" class="hero-carousel__arrow hero-carousel__arrow--next" aria-label="Sonraki slayt" @click="go(current + 1)">
        <AppIcon name="chevron-right" :size="22" />
      </button>
      <div class="hero-carousel__dots">
        <button
          v-for="(b, i) in banners"
          :key="b.id"
          type="button"
          class="hero-carousel__dot"
          :class="{ 'hero-carousel__dot--active': i === current }"
          :aria-label="`${i + 1}. slayta git`"
          :aria-current="i === current ? 'true' : undefined"
          @click="go(i)"
        />
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
.hero-carousel {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-lg);

  &__track {
    display: flex;
    transition: transform 0.5s ease;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &__slide {
    flex: 0 0 100%;
  }

  &__link {
    display: block;
  }

  &__img {
    width: 100%;
    height: auto;
    // Mobil banner görselleri 3:2, masaüstü 3:1
    aspect-ratio: 3 / 2;
    object-fit: cover;

    @include tablet {
      aspect-ratio: 3 / 1;
    }
  }

  &__arrow {
    position: absolute;
    top: 50%;
    display: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: var(--color-bg);
    box-shadow: var(--shadow-header-btn);
    color: var(--color-primary);
    transform: translateY(-50%);

    &--prev {
      left: var(--space-4);
    }

    &--next {
      right: var(--space-4);
    }

    @include tablet {
      display: grid;
    }
  }

  &__dots {
    position: absolute;
    left: 0;
    right: 0;
    bottom: var(--space-3);
    display: flex;
    justify-content: center;
    gap: var(--space-2);
  }

  &__dot {
    width: 10px;
    height: 10px;
    padding: 0;
    border: 2px solid #fff;
    border-radius: 5px;
    background: rgb(255 255 255 / 50%);
    transition: width 0.2s;

    &--active {
      width: 28px;
      background: #fff;
    }
  }
}
</style>
