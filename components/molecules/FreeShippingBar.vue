<script setup lang="ts">
/** "Ücretsiz kargo için X TL kaldı" çubuğu. Sepet sayfası ve mini sepet kullanır. */
interface Props {
  /** Sınıra kalan tutar; 0 ise kargo ücretsiz */
  remaining: number
  threshold: number
}

const props = defineProps<Props>()

const reached = computed(() => props.remaining <= 0)
const percent = computed(() =>
  Math.min(Math.max(Math.round(((props.threshold - props.remaining) / props.threshold) * 100), 0), 100),
)
</script>

<template>
  <div class="free-shipping" :class="{ 'free-shipping--reached': reached }">
    <p class="free-shipping__text">
      <AppIcon :name="reached ? 'check' : 'truck'" :size="18" />
      <span v-if="reached">Standart kargo ücretsiz!</span>
      <span v-else>Ücretsiz kargo için <strong>{{ formatPrice(remaining) }}</strong> kaldı</span>
    </p>
    <!-- Bilgi yukarıdaki metinde var; çubuk yalnızca görsel -->
    <div class="free-shipping__track" aria-hidden="true">
      <div class="free-shipping__fill" :style="{ width: `${percent}%` }" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.free-shipping {
  &__text {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-2);
    font-size: var(--font-size-base);

    :deep(svg) {
      flex-shrink: 0;
      color: var(--color-primary);
    }
  }

  &__track {
    height: 6px;
    overflow: hidden;
    border-radius: 3px;
    background: var(--color-bg-muted);
  }

  &__fill {
    height: 100%;
    border-radius: inherit;
    background: var(--color-primary);
    transition: width 0.3s;
  }

  &--reached &__text {
    color: var(--color-success-dark);

    :deep(svg) {
      color: var(--color-success-dark);
    }
  }

  &--reached &__fill {
    background: var(--color-success);
  }
}
</style>
