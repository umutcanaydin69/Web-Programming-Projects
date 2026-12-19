<script setup lang="ts">
import type { PaginatedResponse, Review, ReviewSort } from '~/types'

/**
 * Ürün detayındaki yorumlar bölümü: puan özeti + sıralanabilir liste + "Daha fazla".
 * İlk 5 yorum SSR ile gelir (arama motorları da görür); "Daha fazla" limiti artırarak yeniden çeker.
 */
interface Props {
  slug: string
  rating: number
  reviewCount: number
}

const props = defineProps<Props>()
const emit = defineEmits<{ write: [] }>()

const PAGE = 5
const sort = ref<ReviewSort>('newest')
const limit = ref(PAGE)
watch(sort, () => (limit.value = PAGE))

const { data, status } = useApi<PaginatedResponse<Review>>(() => `/products/${props.slug}/reviews`, {
  query: { sort, limit },
  key: `reviews-${props.slug}`,
})
</script>

<template>
  <section id="yorumlar" class="product-reviews" aria-label="Yorumlar">
    <!-- Başlık, sıralama ve "Yorum Yap" ReviewList'in içinde -->
    <div class="product-reviews__body">
      <RatingSummary :average="rating" :count="reviewCount" class="product-reviews__summary" />
      <ReviewList
        v-model:sort="sort"
        :reviews="data?.data ?? []"
        :total="data?.meta.total ?? 0"
        :loading="status === 'pending'"
        @write="emit('write')"
        @load-more="limit += PAGE"
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.product-reviews {
  scroll-margin-top: calc(var(--header-height-desktop) + var(--space-4));

  &__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);

    @include desktop {
      grid-template-columns: 260px minmax(0, 1fr);
      align-items: start;
    }
  }
}
</style>
