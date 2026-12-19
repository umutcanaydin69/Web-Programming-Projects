<script setup lang="ts">
import type { Product, ProductVariant } from '~/types'

/**
 * Ürün detayının sağ sütunu: ad, yayınevi/yazar bağlantıları, puan, fiyat + indirim kutusu,
 * varyant (cilt/renk) seçimi, adet, "Sepete Ekle" ve favori. Sepet/favori useCart/useFavorites ile.
 * Seçili varyant `v-model:variant` ile sayfaya bildirilir (sabit alt çubuk aynı fiyatı göstersin diye).
 */
interface Props {
  product: Product
  /** Hızlı önizleme: yorum bağlantıları gizlenir, ad sayfa başlığı (h1) olmaz */
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), { compact: false })
const emit = defineEmits<{ 'write-review': [] }>()
const variant = defineModel<ProductVariant | undefined>('variant', { default: undefined })

const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()

// Varsayılan: stokta olan ilk varyant
if (!variant.value && props.product.variants.length) {
  variant.value = props.product.variants.find((v) => v.stock > 0) ?? props.product.variants[0]
}

const delta = computed(() => variant.value?.priceDelta ?? 0)
const price = computed(() => roundPrice(props.product.price + delta.value))
const listPrice = computed(() => roundPrice(props.product.listPrice + delta.value))
const stock = computed(() => variant.value?.stock ?? props.product.stock)
const inStock = computed(() => stock.value > 0)
const quantity = ref(1)
const maxQuantity = computed(() => Math.max(1, Math.min(stock.value, 10)))
watch(variant, () => (quantity.value = Math.min(quantity.value, maxQuantity.value)))

const favorite = computed(() => isFavorite(props.product.id))
const variantLabel = computed(() => (props.product.variants[0]?.kind === 'color' ? 'Renk' : 'Kapak türü'))
/** Kurmaca sadakat puanı: her 10 TL için 1 puan */
const points = computed(() => Math.floor(price.value / 10))

function add(): void {
  if (addToCart(props.product, { quantity: quantity.value, variant: variant.value })) quantity.value = 1
}

defineExpose({ add })
</script>

<template>
  <div class="buy-box">
    <AppHeading :level="compact ? 3 : 1" :size="compact ? 'lg' : 'xl'" class="buy-box__title">{{ product.title }}</AppHeading>

    <div class="buy-box__by">
      <AppLink :to="`/yayinevi/${product.publisher.slug}`" variant="muted">{{ product.publisher.name }}</AppLink>
      <span v-if="product.authors.length" class="buy-box__authors">
        <template v-for="(a, i) in product.authors" :key="a.id">
          <AppLink :to="`/yazar/${a.slug}`" strong>{{ a.name }}</AppLink><span v-if="i < product.authors.length - 1">, </span>
        </template>
      </span>
    </div>

    <div class="buy-box__rating">
      <AppRating v-if="compact" :model-value="product.rating" color="gold" show-value :count="product.reviewCount" />
      <a v-else href="#yorumlar" class="buy-box__rating-link">
        <AppRating :model-value="product.rating" color="gold" show-value :count="product.reviewCount" />
      </a>
      <AppButton v-if="!compact" variant="outline" size="sm" icon-left="comment" @click="emit('write-review')">Yorum Yap</AppButton>
    </div>

    <div class="buy-box__pricing">
      <ProductPrice :price="price" :list-price="listPrice" :discount-rate="product.discountRate" layout="detail" />
      <DiscountBox
        v-if="product.discountRate > 0"
        :price="price"
        :list-price="listPrice"
        :discount-rate="product.discountRate"
        :points="points"
      />
    </div>

    <fieldset v-if="product.variants.length" class="buy-box__variants">
      <legend class="buy-box__label">{{ variantLabel }}</legend>
      <div class="buy-box__variant-list">
        <AppTag
          v-for="v in product.variants"
          :key="v.id"
          :label="v.priceDelta ? `${v.label} (${v.priceDelta > 0 ? '+' : ''}${formatPrice(v.priceDelta)})` : v.label"
          :active="variant?.id === v.id"
          :swatch="v.swatch"
          :disabled="v.stock <= 0"
          selectable
          @select="variant = v"
        />
      </div>
    </fieldset>

    <p class="buy-box__stock" :class="{ 'buy-box__stock--out': !inStock }">
      <AppIcon :name="inStock ? 'check' : 'alert'" :size="16" />
      {{ inStock ? (stock <= 5 ? `Son ${stock} ürün` : 'Stokta') : 'Tükendi' }}
    </p>

    <div class="buy-box__actions">
      <div class="buy-box__qty">
        <span class="buy-box__label">Adet</span>
        <QuantitySelector v-model="quantity" :max="maxQuantity" :disabled="!inStock" :label="`${product.title} adedi`" />
      </div>
      <AppButton class="buy-box__add" size="lg" uppercase icon-left="cart" :disabled="!inStock" @click="add">
        {{ inStock ? 'Sepete Ekle' : 'Tükendi' }}
      </AppButton>
    </div>

    <button
      type="button"
      class="buy-box__fav"
      :aria-pressed="favorite"
      @click="toggleFavorite(product)"
    >
      <AppIcon name="heart" :size="18" :filled="favorite" :class="{ 'buy-box__fav-icon--on': favorite }" />
      {{ favorite ? 'Favorilerimde' : 'Favorilerime ekle' }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.buy-box {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__title {
    margin: 0;
  }

  &__by {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__authors {
    font-size: var(--font-size-lg);
  }

  &__rating {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__rating-link {
    color: inherit;
  }

  &__pricing {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-4) 0;
    border-top: 1px solid var(--color-border);
    border-bottom: 1px solid var(--color-border);
  }

  &__variants {
    margin: 0;
    padding: 0;
    border: 0;
  }

  &__variant-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  &__label {
    display: block;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    color: var(--color-text-dark);
  }

  &__stock {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    margin: 0;
    color: var(--color-success-dark);
    font-weight: var(--font-weight-medium);

    &--out {
      color: var(--color-primary);
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-4);
  }

  &__qty {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__add {
    flex: 1;
    min-width: 200px;
  }

  &__fav {
    display: inline-flex;
    align-self: flex-start;
    align-items: center;
    gap: var(--space-2);
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-text);
    cursor: pointer;

    &:hover {
      color: var(--color-primary);
    }
  }

  &__fav-icon--on {
    color: var(--color-primary);
  }
}
</style>
