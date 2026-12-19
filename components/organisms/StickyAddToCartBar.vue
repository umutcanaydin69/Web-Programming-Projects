<script setup lang="ts">
import type { Product } from '~/types'

/**
 * Ürün detayında, asıl "Sepete Ekle" düğmesi ekrandan çıkınca alttan beliren sabit çubuk.
 * Görünürlüğü sayfa belirler (IntersectionObserver ile) ve `visible` olarak verir.
 */
interface Props {
  product: Pick<Product, 'title' | 'images' | 'price' | 'stock' | 'publisher'>
  visible: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), { loading: false })

defineEmits<{ add: [] }>()

const inStock = computed(() => props.product.stock > 0)
</script>

<template>
  <Transition name="sticky-bar">
    <div v-show="visible" class="sticky-bar" role="region" aria-label="Hızlı satın alma">
      <div class="container sticky-bar__inner">
        <AppImage class="sticky-bar__img" :src="product.images[0] ?? ''" alt="" ratio="2 / 3" />
        <div class="sticky-bar__info">
          <span class="sticky-bar__publisher">{{ product.publisher.name }}</span>
          <strong class="sticky-bar__title">{{ product.title }}</strong>
        </div>
        <AppPrice class="sticky-bar__price" :value="product.price" variant="success" size="lg" />
        <AppButton
          class="sticky-bar__btn"
          size="lg"
          uppercase
          icon-left="cart"
          :disabled="!inStock"
          :loading="loading"
          @click="$emit('add')"
        >
          {{ inStock ? 'Sepete Ekle' : 'Tükendi' }}
        </AppButton>
      </div>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
.sticky-bar {
  position: fixed;
  left: 0;
  right: 0;
  // Mobilde alt sekme çubuğunun üstünde
  bottom: var(--mobile-tabbar-height);
  z-index: var(--z-header);
  background: var(--color-bg);
  box-shadow: 0 -4px 12px rgb(0 0 0 / 10%);

  @include tablet {
    bottom: 0;
  }

  &__inner {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding-top: var(--space-2);
    padding-bottom: var(--space-2);
  }

  &__img {
    display: none;
    width: 40px;

    @include tablet {
      display: block;
    }
  }

  &__info {
    display: none;
    flex: 1;
    min-width: 0;

    @include tablet {
      display: flex;
      flex-direction: column;
    }
  }

  &__publisher {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__title {
    overflow: hidden;
    color: var(--color-text-strong);
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__price {
    flex-shrink: 0;
  }

  &__btn {
    flex: 1;

    @include tablet {
      flex: 0 0 260px;
    }
  }
}

.sticky-bar-enter-active,
.sticky-bar-leave-active {
  transition: transform 0.25s;
}

.sticky-bar-enter-from,
.sticky-bar-leave-to {
  transform: translateY(100%);
}
</style>
