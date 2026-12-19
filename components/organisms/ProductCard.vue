<script setup lang="ts">
import type { Product } from '~/types'

/**
 * Ürün kartı: kapak · yıldızlar · ad · yayınevi · yazar · eski fiyat + indirim · kırmızı fiyat düğmesi.
 * Fiyat düğmesi aynı zamanda "Sepete ekle" düğmesidir (üzerine gelince yazı değişir).
 * Sepete/favoriye ekleme useCart ve useFavorites üzerinden store'a yazılır (bildirim + mini sepet dahil).
 */
interface Props {
  product: Product
  /** Ekranın üstündeki kartlarda görsel hemen yüklensin (LCP) */
  eager?: boolean
}

const props = withDefaults(defineProps<Props>(), { eager: false })

const ui = useUiStore()
const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()
const favorite = computed(() => isFavorite(props.product.id))

const to = computed(() => `/urun/${props.product.slug}`)
const inStock = computed(() => props.product.stock > 0)
const authorNames = computed(() => props.product.authors.map((a) => a.name).join(', '))
const buyLabel = computed(() =>
  inStock.value ? `${props.product.title} sepete ekle, ${formatPrice(props.product.price)}` : `${props.product.title} tükendi`,
)
</script>

<template>
  <article class="product-card">
    <button
      type="button"
      class="product-card__fav"
      :class="{ 'product-card__fav--active': favorite }"
      :aria-pressed="favorite"
      :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
      @click="toggleFavorite(product)"
    >
      <AppIcon name="heart" :size="18" :filled="favorite" />
    </button>
    <button
      type="button"
      class="product-card__preview"
      :aria-label="`${product.title} hızlı önizleme`"
      aria-haspopup="dialog"
      @click="ui.openQuickView(product)"
    >
      <AppIcon name="eye" :size="18" />
    </button>
    <AppBadge v-if="product.discountRate >= 30" class="product-card__badge" size="sm">%{{ product.discountRate }}</AppBadge>

    <NuxtLink :to="to" class="product-card__cover" tabindex="-1" aria-hidden="true">
      <AppImage :src="product.images[0] ?? ''" alt="" ratio="2 / 3" :lazy="!eager" />
    </NuxtLink>

    <AppRating class="product-card__rating" :model-value="product.rating" size="sm" />

    <h3 class="product-card__title">
      <NuxtLink :to="to">{{ product.title }}</NuxtLink>
    </h3>
    <NuxtLink :to="`/yayinevi/${product.publisher.slug}`" class="product-card__publisher">
      {{ product.publisher.name }}
    </NuxtLink>
    <p v-if="authorNames" class="product-card__author">{{ authorNames }}</p>

    <button
      type="button"
      class="product-card__buy"
      :disabled="!inStock"
      :aria-label="buyLabel"
      @click="addToCart(product)"
    >
      <ProductPrice :price="product.price" :list-price="product.listPrice" :discount-rate="product.discountRate" />
      <span class="product-card__buy-hover" aria-hidden="true">
        <template v-if="inStock"><AppIcon name="cart" :size="16" /> Sepete Ekle</template>
        <template v-else>Tükendi</template>
      </span>
    </button>
  </article>
</template>

<style scoped lang="scss">
.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  height: 100%;
  padding: var(--space-4) var(--space-3) var(--space-3);
  border-radius: var(--radius-card);
  background: var(--color-bg);
  box-shadow: var(--shadow-card);
  text-align: center;

  @include tablet {
    padding: var(--space-4);
  }

  &__fav,
  &__preview {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
    z-index: 1;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: 50%;
    background: rgb(255 255 255 / 90%);
    box-shadow: var(--shadow-header-btn);
    color: var(--color-primary);
  }

  &__fav--active {
    background: var(--color-primary);
    color: #fff;
  }

  // Fareli cihazda kartın üzerine gelince, dokunmatikte her zaman görünür
  &__preview {
    top: calc(var(--space-3) + 40px);

    @media (hover: hover) {
      opacity: 0;
      transition: opacity 0.15s;
    }
  }

  &:hover &__preview,
  &__preview:focus-visible {
    opacity: 1;
  }

  &__badge {
    position: absolute;
    top: var(--space-3);
    left: var(--space-3);
    z-index: 1;
  }

  &__cover {
    display: block;
    width: 72%;
    margin-bottom: var(--space-2);
    transition: transform 0.2s;
  }

  &:hover &__cover {
    transform: translateY(-3px);
  }

  &__title {
    display: -webkit-box;
    min-height: 2.6em;
    overflow: hidden;
    font-size: var(--font-size-base);
    line-height: 1.3;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;

    a:hover {
      color: var(--color-primary);
    }
  }

  &__publisher {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);

    &:hover {
      color: var(--color-primary);
    }
  }

  &__author {
    overflow: hidden;
    max-width: 100%;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__buy {
    position: relative;
    width: 100%;
    margin-top: auto;
    padding: var(--space-2) 0 0;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: inherit;

    &:disabled {
      cursor: not-allowed;
    }
  }

  // Fiyat şeridinin üstüne binen "Sepete Ekle" yazısı
  &__buy-hover {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    height: var(--button-height);
    border-radius: var(--radius-sm);
    background: var(--color-primary-dark);
    color: #fff;
    font-weight: var(--font-weight-semibold);
    opacity: 0;
    transition: opacity 0.15s;
  }

  &__buy:hover:not(:disabled) &__buy-hover,
  &__buy:focus-visible &__buy-hover {
    opacity: 1;
  }

  &__buy:disabled &__buy-hover {
    background: var(--color-text-muted);
    opacity: 1;
  }
}
</style>
