<script setup lang="ts">
import type { CampaignSummary } from '~/types'

/**
 * Kampanya kartı: görsel + rozet + başlık + bitiş tarihi. Ana sayfa kampanya kaydırıcısı ve
 * kampanyalar sayfası kullanır. wide: ana sayfadaki geniş kampanya kutusu (görsel + açıklama yan yana).
 */
interface Props {
  campaign: CampaignSummary
  wide?: boolean
  /** Ekranın üstündeki kartta false verin */
  lazy?: boolean
}

const props = withDefaults(defineProps<Props>(), { wide: false, lazy: true })

// Sunucu ve istemcide aynı çıktı için saat dilimine bağlı olmayan biçimlendirme
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const endsAtLabel = computed(() => {
  const [y, m, d] = props.campaign.endsAt.split('-').map(Number)
  if (!y || !m || !d) return props.campaign.endsAt
  return `${d} ${MONTHS[m - 1]} ${y}`
})
</script>

<template>
  <NuxtLink :to="`/kampanyalar/${campaign.slug}`" class="campaign-card" :class="{ 'campaign-card--wide': wide }">
    <AppImage
      :src="campaign.image"
      alt=""
      ratio="2 / 1"
      fit="cover"
      :lazy="lazy"
      class="campaign-card__image"
    />
    <span class="campaign-card__body">
      <AppBadge variant="primary" class="campaign-card__badge">{{ campaign.badge }}</AppBadge>
      <span class="campaign-card__title">{{ campaign.title }}</span>
      <span v-if="wide" class="campaign-card__desc">{{ campaign.description }}</span>
      <span class="campaign-card__meta">
        {{ campaign.productCount }} ürün · Son gün {{ endsAtLabel }}
      </span>
    </span>
  </NuxtLink>
</template>

<style scoped lang="scss">
.campaign-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  box-shadow: var(--shadow-header-btn);
  transition:
    box-shadow 0.15s,
    transform 0.15s;

  &:hover {
    box-shadow: var(--shadow-card);
    transform: translateY(-2px);
  }
  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    padding: var(--space-3) var(--space-4) var(--space-4);
  }

  &__title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
  }

  &__desc {
    color: var(--color-text);
  }

  &__meta {
    margin-top: auto;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  // Geniş banner: tablet ve üstünde görsel solda, metin sağda (görselin kendi yazısı kapanmaz)
  &--wide {
    @include tablet {
      display: grid;
      grid-template-columns: 2fr 1fr;
      align-items: stretch;

      .campaign-card__body {
        justify-content: center;
        gap: var(--space-2);
        padding: var(--space-6);
      }
      .campaign-card__title {
        font-size: var(--font-size-xl);
      }
      .campaign-card__meta {
        margin-top: var(--space-2);
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover {
      transform: none;
    }
  }
}
</style>
