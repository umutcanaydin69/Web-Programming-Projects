<script setup lang="ts">
import type { CartItem } from '~/types'

/**
 * Sağdan açılan mini sepet. Header'daki sepet düğmesi ve "Sepete ekle" sonrası açılır (ui store).
 * Adım 13'te ürünler cart store'dan okunacak; şimdilik prop ile alır, değişiklikleri olay olarak yayar.
 */
interface Props {
  items?: CartItem[]
}

const props = withDefaults(defineProps<Props>(), { items: () => [] })

const emit = defineEmits<{ 'update-quantity': [productId: string, quantity: number]; remove: [productId: string] }>()

const ui = useUiStore()

const itemCount = computed(() => props.items.reduce((sum, i) => sum + i.quantity, 0))
const subtotal = computed(() => props.items.reduce((sum, i) => sum + i.price * i.quantity, 0))
const savings = computed(() => props.items.reduce((sum, i) => sum + Math.max(i.listPrice - i.price, 0) * i.quantity, 0))
</script>

<template>
  <SideDrawer v-model:open="ui.miniCartOpen" title="Sepetim" close-position="left">
    <template #title>
      <span class="mini-cart__title">
        <AppIcon name="cart" :size="28" />
        Sepetim <span v-if="itemCount" class="mini-cart__count">({{ itemCount }} ürün)</span>
      </span>
    </template>

    <EmptyState
      v-if="!items.length"
      icon="cart"
      title="Sepetiniz boş"
      description="Beğendiğiniz kitapları sepete ekleyerek alışverişe başlayabilirsiniz."
    />
    <ul v-else class="mini-cart__list">
      <li v-for="item in items" :key="`${item.productId}-${item.variantId ?? ''}`">
        <CartLineItem
          :item="item"
          compact
          @update:quantity="(q) => emit('update-quantity', item.productId, q)"
          @remove="emit('remove', item.productId)"
        />
      </li>
    </ul>

    <template #footer>
      <dl v-if="items.length" class="mini-cart__totals">
        <div v-if="savings > 0" class="mini-cart__row mini-cart__row--saving">
          <dt>Kazancınız</dt>
          <dd><AppPrice :value="savings" variant="success" size="sm" /></dd>
        </div>
        <div class="mini-cart__row">
          <dt>Ara toplam</dt>
          <dd><AppPrice :value="subtotal" size="lg" /></dd>
        </div>
      </dl>
      <div class="mini-cart__actions">
        <AppButton to="/sepet" block uppercase size="lg" @click="ui.closeOverlays()">Sepete Git</AppButton>
        <AppButton v-if="items.length" variant="ghost" block @click="ui.closeOverlays()">Alışverişe Devam Et</AppButton>
      </div>
    </template>
  </SideDrawer>
</template>

<style scoped lang="scss">
.mini-cart {
  &__title {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--color-text-strong);

    :deep(svg) {
      color: var(--color-primary);
    }
  }

  &__count {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--color-text-muted);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__totals {
    margin: 0 0 var(--space-3);
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0;

    dt {
      font-weight: var(--font-weight-medium);
    }

    dd {
      margin: 0;
    }

    &--saving dt {
      color: var(--color-success-dark);
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
}
</style>
