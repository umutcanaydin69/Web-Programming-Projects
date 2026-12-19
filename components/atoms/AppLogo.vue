<script setup lang="ts">
/**
 * Projeye özgü logo. Hedef sitenin logosu telif nedeniyle KULLANILMAZ;
 * yalnızca marka rengi (kırmızı) ve genel yerleşim (logo + alt slogan) örnek alındı.
 */
interface Props {
  /** Mobil header için yalnızca simge */
  compact?: boolean
  showSlogan?: boolean
}

withDefaults(defineProps<Props>(), { compact: false, showSlogan: true })
</script>

<template>
  <NuxtLink to="/" class="app-logo" :class="{ 'app-logo--compact': compact }" aria-label="BKM Kitap Klon ana sayfa">
    <svg class="app-logo__mark" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="var(--color-primary)" />
      <path d="M10 11h8a3 3 0 0 1 2 1 3 3 0 0 1 2-1h8v18h-8a3 3 0 0 0-2 1 3 3 0 0 0-2-1h-8z" fill="#fff" />
      <path d="M20 12v18" stroke="var(--color-primary)" stroke-width="1.5" />
    </svg>
    <span v-if="!compact" class="app-logo__text">
      <span class="app-logo__name"><strong>BKM Kitap</strong> Klon</span>
      <span v-if="showSlogan" class="app-logo__slogan">eğitim amaçlı ön yüz klonu</span>
    </span>
  </NuxtLink>
</template>

<style scoped lang="scss">
.app-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-strong);

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
    border-radius: var(--radius-sm);
  }

  &__text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
  }

  &__name {
    font-size: 20px;
    white-space: nowrap;
    font-weight: var(--font-weight-medium);
    letter-spacing: -0.5px;

    @include tablet {
      font-size: 24px;
    }

    strong {
      color: var(--color-primary);
      font-weight: var(--font-weight-bold);
    }
  }

  &__slogan {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  // Çok dar telefonlar (320px): header taşmasın
  @media (max-width: 359px) {
    &__name {
      font-size: 15px;
    }

    &__slogan {
      display: none;
    }
  }
}
</style>
