<script setup lang="ts">
/** Yorumlar bölümünün özeti: ortalama puan, toplam yorum ve (verilirse) yıldız dağılımı çubukları. */
interface Props {
  average: number
  count: number
  /** Yıldız → yorum sayısı, ör. { 5: 10, 4: 3, 3: 1, 2: 0, 1: 0 } */
  distribution?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>
}

const props = withDefaults(defineProps<Props>(), { distribution: undefined })

const STARS = [5, 4, 3, 2, 1] as const
const percent = (star: (typeof STARS)[number]): number =>
  props.count ? Math.round(((props.distribution?.[star] ?? 0) / props.count) * 100) : 0
</script>

<template>
  <div class="rating-summary">
    <div class="rating-summary__score">
      <strong>{{ average.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }}</strong>
      <AppRating :model-value="average" color="gold" />
      <span>{{ count }} değerlendirme</span>
    </div>
    <ul v-if="distribution" class="rating-summary__bars">
      <li v-for="star in STARS" :key="star">
        <span class="rating-summary__star">{{ star }} <AppIcon name="star" :size="12" filled /></span>
        <span
          class="rating-summary__track"
          role="meter"
          :aria-valuenow="percent(star)"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="`${star} yıldız: yüzde ${percent(star)}`"
        >
          <span class="rating-summary__bar" :style="{ width: `${percent(star)}%` }" />
        </span>
        <span class="rating-summary__count">{{ distribution[star] ?? 0 }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.rating-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-6);

  &__score {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);

    strong {
      font-size: 40px;
      line-height: 1;
      color: var(--color-text-strong);
    }
  }

  &__bars {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    flex: 1;
    min-width: 200px;

    li {
      display: grid;
      grid-template-columns: 36px 1fr 28px;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-sm);
    }
  }

  &__star {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--color-rating);
    font-weight: var(--font-weight-semibold);
  }

  &__track {
    height: 8px;
    border-radius: 4px;
    background: var(--color-bg-muted);
    overflow: hidden;
  }

  &__bar {
    display: block;
    height: 100%;
    background: var(--color-rating);
  }

  &__count {
    text-align: right;
    color: var(--color-text-muted);
  }
}
</style>
