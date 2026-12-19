<script setup lang="ts">
/**
 * Yayınevi / yazar / kampanya sayfalarının üst bilgi kutusu: görsel + başlık (h1) + kısa bilgiler + açıklama.
 * round: yazar fotoğrafı gibi yuvarlak görsel.
 */
interface Props {
  title: string
  image: string
  description?: string
  /** "İstanbul · 1998'den beri · 24 ürün" gibi kısa bilgiler */
  facts?: string[]
  round?: boolean
}

withDefaults(defineProps<Props>(), { description: undefined, facts: () => [], round: false })
</script>

<template>
  <header class="entity-header" :class="{ 'entity-header--round': round }">
    <AppImage :src="image" alt="" :ratio="round ? '1 / 1' : '2 / 1'" :fit="round ? 'cover' : 'contain'" :lazy="false" class="entity-header__image" />
    <div class="entity-header__body">
      <AppHeading :level="1" size="lg">{{ title }}</AppHeading>
      <ul v-if="facts.length" class="entity-header__facts">
        <li v-for="f in facts" :key="f">{{ f }}</li>
      </ul>
      <p v-if="description" class="entity-header__desc">{{ description }}</p>
      <slot />
    </div>
  </header>
</template>

<style scoped lang="scss">
.entity-header {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-soft);

  @include tablet {
    grid-template-columns: 200px minmax(0, 1fr);
    gap: var(--space-6);
    padding: var(--space-6);
  }

  &__image {
    overflow: hidden;
    border-radius: var(--radius-md);
    background: var(--color-bg);
  }

  &--round &__image {
    border-radius: 50%;

    @include tablet {
      max-width: 160px;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);

    li + li::before {
      content: '·';
      margin-right: var(--space-3);
    }
  }

  &__desc {
    margin: 0;
    line-height: 1.7;
  }
}
</style>
