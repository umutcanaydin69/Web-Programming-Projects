<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** Kırmızı çerçeveli avantajlar şeridi (ana sayfa altı). Metinler projeye özgüdür. */
interface Advantage {
  icon: IconName
  title: string
  text: string
}

interface Props {
  items?: Advantage[]
}

withDefaults(defineProps<Props>(), {
  items: () => [
    { icon: 'book', title: 'Geniş Çeşit', text: 'Kitap, kırtasiye ve hobi ürünleri tek yerde' },
    { icon: 'truck', title: 'Hızlı Kargo', text: '500 TL üzeri siparişlerde ücretsiz gönderim' },
    { icon: 'credit-card', title: 'Taksit İmkânı', text: 'Kredi kartına 6 aya varan taksit' },
    { icon: 'gift', title: 'Hediye Paketi', text: 'Sevdiklerinize özenle paketlenmiş kitaplar' },
  ],
})
</script>

<template>
  <section class="advantages" aria-label="Alışveriş avantajları">
    <ul class="advantages__list">
      <li v-for="a in items" :key="a.title" class="advantages__item">
        <span class="advantages__icon"><AppIcon :name="a.icon" :size="26" /></span>
        <span>
          <strong class="advantages__title">{{ a.title }}</strong>
          <span class="advantages__text">{{ a.text }}</span>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.advantages {
  padding: var(--space-4);
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-lg);

  @include tablet {
    padding: var(--space-5) var(--space-6);
  }

  &__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);

    @include desktop {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  &__item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__icon {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__title {
    display: block;
    color: var(--color-text-strong);
  }

  &__text {
    display: block;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }
}
</style>
