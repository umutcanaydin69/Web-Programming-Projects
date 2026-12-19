<script setup lang="ts">
import type { Order } from '~/types'

/** Siparişlerim listesindeki özet kart. */
interface Props {
  order: Order
}

const props = defineProps<Props>()

const MAX_IMAGES = 4
const to = computed(() => `/hesabim/siparislerim/${props.order.id}`)
const status = computed(() => ORDER_STATUSES[props.order.status])
const itemCount = computed(() => props.order.items.reduce((sum, i) => sum + i.quantity, 0))
const hiddenCount = computed(() => Math.max(props.order.items.length - MAX_IMAGES, 0))
</script>

<template>
  <article class="order-card">
    <header class="order-card__header">
      <div>
        <h2 class="order-card__id">{{ order.id }}</h2>
        <time :datetime="order.createdAt">{{ formatDateTime(order.createdAt) }}</time>
      </div>
      <AppBadge :variant="status.variant">{{ status.label }}</AppBadge>
    </header>

    <div class="order-card__body">
      <div class="order-card__images">
        <AppImage
          v-for="item in order.items.slice(0, MAX_IMAGES)"
          :key="`${item.productId}-${item.variantId ?? ''}`"
          :src="item.image"
          :alt="item.title"
          ratio="2 / 3"
          class="order-card__image"
        />
        <span v-if="hiddenCount">+{{ hiddenCount }}</span>
      </div>
      <div class="order-card__total">
        <span>{{ itemCount }} ürün</span>
        <AppPrice :value="order.total" />
      </div>
      <AppButton :to="to" variant="outline" size="sm" icon-right="chevron-right" :aria-label="`${order.id} numaralı siparişin detayı`">
        Detay
      </AppButton>
    </div>
  </article>
</template>

<style scoped lang="scss">
.order-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);

  &__header,
  &__body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__header {
    font-size: var(--font-size-sm);
  }

  &__id {
    font-size: var(--font-size-md);
  }

  &__images {
    display: flex;
    flex: 1 1 200px;
    align-items: center;
    gap: var(--space-2);
  }

  &__image {
    width: 44px;
  }

  &__total {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-size: var(--font-size-sm);
  }
}
</style>
