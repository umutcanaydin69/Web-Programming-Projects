<script setup lang="ts">
interface Props {
  max?: number
  size?: 'sm' | 'md' | 'lg'
  /** primary: ürün kartındaki kırmızı yıldızlar, gold: ürün detaydaki sarı yıldızlar */
  color?: 'primary' | 'gold'
  /** true ise yıldızlara tıklanarak puan verilir (yorum formu) */
  interactive?: boolean
  /** Yanında "4,3" gibi sayısal değeri gösterir */
  showValue?: boolean
  /** Yanında "(12)" gibi yorum sayısını gösterir */
  count?: number
}

const props = withDefaults(defineProps<Props>(), {
  max: 5,
  size: 'md',
  color: 'primary',
  interactive: false,
  showValue: false,
  count: undefined,
})

const model = defineModel<number>({ default: 0 })
const hover = ref(0)

const iconSize = computed(() => ({ sm: 12, md: 16, lg: 24 })[props.size])
const shown = computed(() => (props.interactive && hover.value ? hover.value : model.value))

/** i. yıldızın dolu kısmının yüzdesi (0–100); yarım yıldızları da destekler */
function fill(i: number): number {
  return Math.round(Math.min(Math.max(shown.value - (i - 1), 0), 1) * 100)
}

const readonlyLabel = computed(
  () => `${props.max} üzerinden ${model.value.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} puan`,
)
</script>

<template>
  <div class="app-rating" :class="[`app-rating--${size}`, `app-rating--${color}`]">
    <div
      v-if="interactive"
      class="app-rating__stars"
      role="radiogroup"
      aria-label="Puan verin"
      @mouseleave="hover = 0"
    >
      <button
        v-for="i in max"
        :key="i"
        type="button"
        class="app-rating__star app-rating__star--button"
        role="radio"
        :aria-checked="model === i"
        :aria-label="`${i} yıldız`"
        @mouseenter="hover = i"
        @focus="hover = i"
        @blur="hover = 0"
        @click="model = i"
      >
        <AppIcon name="star" :size="iconSize" class="app-rating__empty" />
        <span class="app-rating__fill" :style="{ width: `${fill(i)}%` }">
          <AppIcon name="star" :size="iconSize" filled />
        </span>
      </button>
    </div>

    <div v-else class="app-rating__stars" role="img" :aria-label="readonlyLabel">
      <span v-for="i in max" :key="i" class="app-rating__star">
        <AppIcon name="star" :size="iconSize" class="app-rating__empty" />
        <span class="app-rating__fill" :style="{ width: `${fill(i)}%` }">
          <AppIcon name="star" :size="iconSize" filled />
        </span>
      </span>
    </div>

    <span v-if="showValue" class="app-rating__value">
      {{ model.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }}
    </span>
    <span v-if="count !== undefined" class="app-rating__count">({{ count }})</span>
  </div>
</template>

<style scoped lang="scss">
.app-rating {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  &--primary {
    --star-color: var(--color-primary);
  }
  &--gold {
    --star-color: var(--color-rating);
  }

  &__stars {
    display: inline-flex;
    gap: 2px;
  }

  &__star {
    position: relative;
    display: inline-flex;
    color: var(--star-color);

    &--button {
      padding: 2px;
      border: 0;
      background: none;
      cursor: pointer;
      transition: transform 0.1s;

      &:hover {
        transform: scale(1.15);
      }
      &:focus-visible {
        outline: 2px solid var(--color-primary);
        border-radius: var(--radius-sm);
      }
    }
  }

  &__empty {
    opacity: 0.35;
  }

  &__fill {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    overflow: hidden;
    display: inline-flex;
  }

  &__star--button &__fill {
    top: 2px;
    left: 2px;
    height: auto;
  }

  &__value {
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
  }

  &__count {
    color: var(--color-text-muted);
  }

  &--sm {
    font-size: var(--font-size-xs);
  }
  &--lg {
    font-size: var(--font-size-lg);
  }
}
</style>
