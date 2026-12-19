<script setup lang="ts">
import type { Publisher } from '~/types'

/** Ana sayfadaki yayınevi logoları şeridi: beyaz, gölgeli, yuvarlak kutucuklar. */
interface Props {
  publishers: Publisher[]
  title?: string
}

withDefaults(defineProps<Props>(), { title: 'Yayınevleri' })
</script>

<template>
  <section class="publisher-slider">
    <div class="publisher-slider__head">
      <AppHeading :level="2" variant="section">{{ title }}</AppHeading>
      <AppLink to="/yayinevleri" variant="primary">Tümünü gör</AppLink>
    </div>
    <CarouselTrack :label="title" :per-view="[2, 4, 6]" gap="var(--space-3)" :show-dots="false">
      <NuxtLink
        v-for="p in publishers"
        :key="p.id"
        :to="`/yayinevi/${p.slug}`"
        class="publisher-slider__item"
        :title="p.name"
      >
        <AppImage :src="p.logo" :alt="p.name" ratio="2 / 1" />
      </NuxtLink>
    </CarouselTrack>
  </section>
</template>

<style scoped lang="scss">
.publisher-slider {
  &__head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
    margin-bottom: var(--space-3);
  }

  &__item {
    display: block;
    padding: var(--space-3);
    border-radius: var(--radius-lg);
    background: var(--color-bg);
    box-shadow: var(--shadow-header-btn);
    transition: box-shadow 0.2s;

    &:hover {
      box-shadow: var(--shadow-card);
    }
  }
}
</style>
