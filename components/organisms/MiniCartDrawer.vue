<script setup lang="ts">
import { FREE_SHIPPING_THRESHOLD, MAX_QUANTITY_PER_ITEM } from '~/stores/cart'

/**
 * Sağdan açılan mini sepet. Header'daki sepet düğmesi ve "Sepete ekle" sonrası açılır (ui store).
 * Ürünler ve toplamlar cart store'dan okunur; miktar/silme useCart üzerinden yapılır.
 */
const ui = useUiStore()
const { cart, updateQuantity, removeFromCart } = useCart()
</script>

<template>
  <SideDrawer v-model:open="ui.miniCartOpen" title="Sepetim" close-position="left">
    <template #title>
      <span class="mini-cart__title">
        <AppIcon name="cart" :size="28" />
        Sepetim <span v-if="cart.count" class="mini-cart__count">({{ cart.count }} ürün)</span>
      </span>
    </template>

    <EmptyState
      v-if="cart.isEmpty"
      icon="cart"
      title="Sepetiniz boş"
      description="Beğendiğiniz kitapları sepete ekleyerek alışverişe başlayabilirsiniz."
    />
    <ul v-else class="mini-cart__list">
      <li v-for="item in cart.items" :key="`${item.productId}-${item.variantId ?? ''}`">
        <CartLineItem
          :item="item"
          :max-quantity="MAX_QUANTITY_PER_ITEM"
          compact
          @update:quantity="(q) => updateQuantity(item.productId, item.variantId, q)"
          @remove="removeFromCart(item.productId, item.variantId)"
        />
      </li>
    </ul>

    <template #footer>
      <FreeShippingBar
        v-if="!cart.isEmpty"
        class="mini-cart__shipping"
        :remaining="cart.remainingForFreeShipping"
        :threshold="FREE_SHIPPING_THRESHOLD"
      />
      <dl v-if="!cart.isEmpty" class="mini-cart__totals">
        <div v-if="cart.savings > 0" class="mini-cart__row mini-cart__row--saving">
          <dt>Kazancınız</dt>
          <dd><AppPrice :value="cart.savings" variant="success" size="sm" /></dd>
        </div>
        <div class="mini-cart__row">
          <dt>Ara toplam</dt>
          <dd><AppPrice :value="cart.subtotal" size="lg" /></dd>
        </div>
      </dl>
      <div class="mini-cart__actions">
        <AppButton to="/sepet" block uppercase size="lg" @click="ui.closeOverlays()">Sepete Git</AppButton>
        <AppButton v-if="!cart.isEmpty" variant="ghost" block @click="ui.closeOverlays()">Alışverişe Devam Et</AppButton>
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

  &__shipping {
    margin-bottom: var(--space-3);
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
