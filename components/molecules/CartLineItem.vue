<script setup lang="ts">
import type { CartItem } from '~/types'

/**
 * Sepet satırı. (Tip adı `CartItem` ile karışmasın diye bileşen `CartLineItem` adını taşır.)
 * Sepeti kendisi değiştirmez; adet değişimi ve silme isteğini üst bileşene yayar.
 */
interface Props {
  item: CartItem
  /** Mini sepet çekmecesi için daha sıkışık görünüm */
  compact?: boolean
  /** Sipariş özeti/detayı gibi salt-okunur yerlerde adet seçici ve sil düğmesi gizlenir */
  readonly?: boolean
  /** Stoktan bağımsız adet üst sınırı (ürün başına sipariş sınırı) */
  maxQuantity?: number
}

const props = withDefaults(defineProps<Props>(), { compact: false, readonly: false, maxQuantity: 99 })

const emit = defineEmits<{ 'update:quantity': [quantity: number]; remove: [] }>()

const quantity = computed({
  get: () => props.item.quantity,
  set: (value: number) => emit('update:quantity', value),
})
const lineTotal = computed(() => props.item.price * props.item.quantity)
</script>

<template>
  <article class="cart-line" :class="{ 'cart-line--compact': compact }">
    <NuxtLink :to="`/urun/${item.slug}`" class="cart-line__image" tabindex="-1" aria-hidden="true">
      <AppImage :src="item.image" alt="" ratio="2 / 3" />
    </NuxtLink>

    <div class="cart-line__body">
      <AppLink :to="`/urun/${item.slug}`" class="cart-line__title" strong>{{ item.title }}</AppLink>
      <p v-if="item.variantLabel" class="cart-line__variant">{{ item.variantLabel }}</p>
      <p v-if="readonly" class="cart-line__qty-text">{{ item.quantity }} adet × {{ formatPrice(item.price) }}</p>

      <div class="cart-line__footer">
        <QuantitySelector
          v-if="!readonly"
          v-model="quantity"
          :max="Math.max(Math.min(item.stock, maxQuantity), 1)"
          size="sm"
          :label="`${item.title} adedi`"
        />
        <div class="cart-line__price">
          <AppPrice v-if="item.listPrice > item.price" :value="item.listPrice * item.quantity" variant="old" size="sm" />
          <AppPrice :value="lineTotal" :size="compact ? 'sm' : 'md'" />
        </div>
      </div>
    </div>

    <button
      v-if="!readonly"
      type="button"
      class="cart-line__remove"
      :aria-label="`${item.title} ürününü sepetten çıkar`"
      @click="emit('remove')"
    >
      <AppIcon name="trash" :size="18" />
    </button>
  </article>
</template>

<style scoped lang="scss">
.cart-line {
  position: relative;
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-8) var(--space-4) 0;
  border-bottom: 1px solid var(--color-border);

  &--compact {
    grid-template-columns: 60px 1fr;
    gap: var(--space-3);
    padding-block: var(--space-3);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  &__title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__variant,
  &__qty-text {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    margin-top: auto;
  }

  &__price {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-left: auto;
  }

  &__remove {
    position: absolute;
    top: var(--space-4);
    right: 0;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--color-text-muted);

    &:hover {
      background: var(--color-primary-soft);
      color: var(--color-primary);
    }
  }
}
</style>
