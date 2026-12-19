<script setup lang="ts">
import type { ProductListResponse } from '~/types'
import { MAX_QUANTITY_PER_ITEM } from '~/stores/cart'

// Sepet (CSR). Satırlar cart store'dan gelir; girişli kullanıcıda Firestore ile eşitlenir.
useSeoMeta({ title: 'Sepetim | BKM Kitap Klon', robots: 'noindex' })

const { cart, updateQuantity, removeFromCart, clearCart } = useCart()

// Yanlışlıkla boşaltmayı önlemek için iki adımlı onay
const confirmingClear = ref(false)
function onClear(): void {
  clearCart()
  confirmingClear.value = false
}

// Öneriler sayfanın açılmasını bekletmez; yüklenemezse bölüm hiç görünmez
const { data: bestsellers } = useApi<ProductListResponse>('/products', {
  key: 'cart-suggestions',
  query: { sort: 'bestseller', inStock: 'true', limit: 20 },
  lazy: true,
})
const suggestions = computed(() => {
  const inCart = new Set(cart.items.map((i) => i.productId))
  return (bestsellers.value?.data ?? []).filter((p) => !inCart.has(p.id)).slice(0, 10)
})
</script>

<template>
  <div class="cart-page">
    <Breadcrumb :items="[{ label: 'Sepetim' }]" />
    <header class="cart-page__header">
      <AppHeading :level="1" size="lg">
        Sepetim <span v-if="cart.count" class="cart-page__count">({{ cart.count }} ürün)</span>
      </AppHeading>
      <div v-if="!cart.isEmpty" class="cart-page__clear">
        <template v-if="confirmingClear">
          <span>Tüm ürünler silinsin mi?</span>
          <AppButton size="sm" @click="onClear">Evet, boşalt</AppButton>
          <AppButton size="sm" variant="ghost" @click="confirmingClear = false">Vazgeç</AppButton>
        </template>
        <AppButton v-else size="sm" variant="ghost" icon-left="trash" @click="confirmingClear = true">Sepeti Boşalt</AppButton>
      </div>
    </header>

    <EmptyState
      v-if="cart.isEmpty"
      icon="cart"
      title="Sepetiniz boş"
      description="Beğendiğiniz kitapları sepete ekleyerek alışverişe başlayabilirsiniz."
      action-label="Alışverişe Başla"
      action-to="/cok-satanlar"
    />
    <div v-else class="cart-page__body">
      <ul class="cart-page__list" aria-label="Sepetteki ürünler">
        <li v-for="item in cart.items" :key="`${item.productId}-${item.variantId ?? ''}`">
          <CartLineItem
            :item="item"
            :max-quantity="MAX_QUANTITY_PER_ITEM"
            @update:quantity="(q) => updateQuantity(item.productId, item.variantId, q)"
            @remove="removeFromCart(item.productId, item.variantId)"
          />
        </li>
      </ul>
      <CartSummary class="cart-page__summary" />
    </div>

    <section v-if="suggestions.length" class="cart-page__suggestions">
      <AppHeading :level="2" variant="section">Çok Satanlar</AppHeading>
      <ProductCarousel :products="suggestions" label="Çok satan ürünler" />
    </section>
  </div>
</template>

<style scoped lang="scss">
.cart-page {
  padding-bottom: var(--space-10);

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  &__count {
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-regular);
    color: var(--color-text-muted);
  }

  &__clear {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  &__body {
    display: grid;
    gap: var(--space-6);

    @include tablet {
      grid-template-columns: minmax(0, 1fr) 300px;
      align-items: start;
    }

    @include desktop {
      grid-template-columns: minmax(0, 1fr) 360px;
      gap: var(--space-8);
    }
  }

  &__summary {
    @include tablet {
      position: sticky;
      top: 100px; // yapışkan header'ın altı
    }
  }

  &__suggestions {
    margin-top: var(--space-10);
  }
}
</style>
