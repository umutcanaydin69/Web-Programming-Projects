<script setup lang="ts">
import type { Product } from '~/types'

/** Hızlı önizleme: ürün kartındaki göz düğmesi `ui.openQuickView(product)` ile açar. Sepete ekleyince yerini mini sepet alır. */
const ui = useUiStore()

const open = computed({
  get: () => ui.quickViewProduct !== null,
  set: (value: boolean) => {
    if (!value) ui.closeOverlays()
  },
})

// Kapanma geçişi sürerken içerik boşalmasın diye son ürün tutulur
const product = shallowRef<Product | null>(null)
watch(
  () => ui.quickViewProduct,
  (next) => {
    if (next) product.value = next
  },
)
</script>

<template>
  <ModalDialog v-model:open="open" title="Hızlı Önizleme" width="860px">
    <div v-if="product" :key="product.id" class="quick-view">
      <ProductGallery :images="product.images" :title="product.title" />
      <div class="quick-view__info">
        <ProductBuyBox :product="product" compact />
        <!-- Zaten o ürünün sayfasındaysak adres değişmez, bu yüzden ayrıca kapatılır -->
        <AppButton :to="`/urun/${product.slug}`" variant="outline" icon-right="chevron-right" @click="ui.closeOverlays()">Tüm Detayları Gör</AppButton>
      </div>
    </div>
  </ModalDialog>
</template>

<style scoped lang="scss">
.quick-view {
  display: grid;
  gap: var(--space-5);

  @include tablet {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    align-items: start;
    gap: var(--space-6);
  }

  // Mobilde kapak ekranı doldurmasın, fiyat ve düğme de görünsün
  :deep(.product-gallery__main) {
    padding: var(--space-3);

    img {
      max-width: 140px;

      @include tablet {
        max-width: 240px;
      }
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
}
</style>
