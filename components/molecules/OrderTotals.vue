<script setup lang="ts">
/** Sipariş tutarları: ödeme özeti ve sipariş onayı/detayı ortak kullanır. */
interface Props {
  subtotal: number
  /** Liste fiyatına göre kazanç; bilgi amaçlıdır, toplamdan ayrıca düşülmez */
  discount?: number
  /** null: kargo yöntemi henüz seçilmedi */
  shippingFee: number | null
  total: number
}

withDefaults(defineProps<Props>(), { discount: 0 })
</script>

<template>
  <dl class="order-totals">
    <div class="order-totals__row">
      <dt>Ara toplam</dt>
      <dd><AppPrice :value="subtotal" size="sm" /></dd>
    </div>
    <div class="order-totals__row">
      <dt>Kargo</dt>
      <dd>
        <span v-if="shippingFee === null" class="order-totals__pending">Kargo adımında seçilir</span>
        <span v-else-if="shippingFee === 0" class="order-totals__free">Ücretsiz</span>
        <AppPrice v-else :value="shippingFee" size="sm" />
      </dd>
    </div>
    <div class="order-totals__row order-totals__row--total">
      <dt>Toplam</dt>
      <dd><AppPrice :value="total" size="lg" /></dd>
    </div>
    <div v-if="discount > 0" class="order-totals__row order-totals__free">
      <dt>Bu siparişteki kazancınız</dt>
      <dd>{{ formatPrice(discount) }}</dd>
    </div>
  </dl>
</template>

<style scoped lang="scss">
.order-totals {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);

    dd {
      margin: 0;
    }

    &--total {
      padding-top: var(--space-3);
      border-top: 1px solid var(--color-border);
      font-weight: var(--font-weight-semibold);
    }
  }

  &__pending {
    font-size: var(--font-size-sm);
  }

  &__free {
    color: var(--color-success-dark);
    font-weight: var(--font-weight-medium);
  }
}
</style>
