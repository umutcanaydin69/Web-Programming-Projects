<script setup lang="ts">
/** Ürün detaydaki yeşil indirim kutusu: indirim yüzdesi, kazanç tutarı ve (varsa) kazanılacak puan. */
interface Props {
  price: number
  listPrice: number
  discountRate: number
  /** Bu alışverişten kazanılacak sadakat puanı (kurmaca) */
  points?: number
}

const props = withDefaults(defineProps<Props>(), { points: undefined })

const savings = computed(() => Math.max(props.listPrice - props.price, 0))
</script>

<template>
  <aside v-if="discountRate > 0" class="discount-box" aria-label="İndirim bilgisi">
    <p class="discount-box__rate">%{{ discountRate }} indirim</p>
    <p class="discount-box__savings">
      <span>Kazancınız</span>
      <strong>{{ formatPrice(savings) }}</strong>
    </p>
    <p v-if="points" class="discount-box__points">+{{ points }} puan kazanırsınız</p>
  </aside>
</template>

<style scoped lang="scss">
.discount-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 140px;
  border: 1px solid var(--color-success);
  border-radius: var(--radius-md);
  overflow: hidden;
  text-align: center;

  &__rate {
    width: 100%;
    padding: var(--space-2);
    background: var(--color-success);
    color: #fff;
    font-weight: var(--font-weight-bold);
  }

  &__savings {
    display: flex;
    flex-direction: column;
    padding: var(--space-2) var(--space-3);
    font-size: var(--font-size-sm);

    strong {
      font-size: var(--font-size-lg);
      color: var(--color-success-dark);
    }
  }

  &__points {
    width: 100%;
    padding: var(--space-1) var(--space-2);
    border-top: 1px dashed var(--color-success);
    font-size: var(--font-size-xs);
    color: var(--color-success-dark);
  }
}
</style>
