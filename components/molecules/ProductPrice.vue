<script setup lang="ts">
/**
 * Ürün fiyat bloğu.
 * card: kartta eski fiyat + kırmızı indirim yüzdesi satırı ve altta tam genişlik kırmızı fiyat şeridi
 * detail: ürün detayında "Liste fiyatı" etiketi + üstü çizili fiyat ve büyük siyah satış fiyatı
 * inline: sepet/özet satırları için yan yana küçük gösterim
 */
interface Props {
  price: number
  listPrice: number
  discountRate: number
  layout?: 'card' | 'detail' | 'inline'
}

const props = withDefaults(defineProps<Props>(), { layout: 'card' })

const hasDiscount = computed(() => props.discountRate > 0 && props.listPrice > props.price)
</script>

<template>
  <div class="product-price" :class="`product-price--${layout}`">
    <template v-if="layout === 'card'">
      <div class="product-price__old-row">
        <template v-if="hasDiscount">
          <AppPrice :value="listPrice" variant="old" size="sm" />
          <span class="product-price__rate">%{{ discountRate }}</span>
        </template>
      </div>
      <div class="product-price__strip"><AppPrice :value="price" variant="inverse" size="md" /></div>
    </template>

    <template v-else-if="layout === 'detail'">
      <div v-if="hasDiscount" class="product-price__old-row">
        <span class="product-price__label">Liste fiyatı</span>
        <AppPrice :value="listPrice" variant="old" size="md" />
      </div>
      <AppPrice :value="price" size="xl" />
    </template>

    <template v-else>
      <AppPrice v-if="hasDiscount" :value="listPrice" variant="old" size="sm" />
      <AppPrice :value="price" size="md" />
    </template>
  </div>
</template>

<style scoped lang="scss">
.product-price {
  &--card {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &--detail {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &--inline {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
  }

  &__old-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 18px;
  }

  &--detail &__old-row {
    justify-content: flex-start;
  }

  &__rate {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
  }

  &__label {
    padding: 2px 6px;
    border-radius: var(--radius-sm);
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
  }

  &__strip {
    display: grid;
    place-items: center;
    height: var(--button-height);
    border-radius: var(--radius-sm);
    background: var(--color-primary);
  }
}
</style>
