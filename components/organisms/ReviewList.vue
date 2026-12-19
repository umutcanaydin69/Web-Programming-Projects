<script setup lang="ts">
import type { Review, ReviewSort, SelectOption } from '~/types'

/**
 * Ürün yorumları bölümü: başlık + sıralama + "Yorum Yap", yorum listesi ve "Daha fazla".
 * Beğen/beğenme oyları yalnızca sayfa açıkken tutulur. Yorum formu `form` slotuna gelir.
 */
interface Props {
  reviews: Review[]
  total: number
  loading?: boolean
  /** Doluysa liste yüklenemedi demektir; "henüz yorum yok" yerine bu ileti gösterilir */
  error?: string
  writeLabel?: string
}

const props = withDefaults(defineProps<Props>(), { loading: false, error: '', writeLabel: 'Yorum Yap' })

const emit = defineEmits<{ write: []; 'load-more': []; retry: [] }>()
const sort = defineModel<ReviewSort>('sort', { default: 'newest' })

const sortOptions: SelectOption[] = [
  { value: 'newest', label: 'En yeni' },
  { value: 'rating-desc', label: 'En yüksek puan' },
  { value: 'rating-asc', label: 'En düşük puan' },
]
const sortValue = computed({
  get: () => sort.value,
  set: (v: string) => {
    if (v === 'newest' || v === 'rating-desc' || v === 'rating-asc') sort.value = v
  },
})

const votes = reactive<Record<string, 'up' | 'down' | undefined>>({})
function vote(id: string, direction: 'up' | 'down'): void {
  votes[id] = votes[id] === direction ? undefined : direction
}
/** Örnek veri: yoruma göre sabit bir başlangıç beğeni sayısı */
const baseLikes = (id: string): number => [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 12

const hasMore = computed(() => props.reviews.length < props.total)
const sortId = `review-sort-${useId()}`
</script>

<template>
  <section class="review-list" aria-labelledby="reviews-title">
    <header class="review-list__head">
      <h2 id="reviews-title" class="review-list__title">
        <AppIcon name="comment" :size="24" />
        Yorumlar ({{ total }})
      </h2>
      <div class="review-list__tools">
        <label :for="sortId" class="visually-hidden">Yorumları sırala</label>
        <AppSelect :id="sortId" v-model="sortValue" :options="sortOptions" size="sm" />
        <AppButton size="sm" icon-left="edit" @click="emit('write')">{{ writeLabel }}</AppButton>
      </div>
    </header>

    <slot name="form" />

    <EmptyState
      v-if="error && !loading"
      icon="alert"
      title="Yorumlar yüklenemedi"
      :description="error"
      action-label="Tekrar Dene"
      @action="emit('retry')"
    />
    <EmptyState
      v-else-if="!reviews.length && !loading"
      icon="comment"
      title="Henüz yorum yok"
      description="Bu ürünü ilk değerlendiren siz olun."
    />
    <ul v-else class="review-list__items">
      <li v-for="r in reviews" :key="r.id">
        <ReviewItem
          :review="r"
          :likes="baseLikes(r.id) + (votes[r.id] === 'up' ? 1 : 0)"
          :dislikes="(baseLikes(r.id) % 3) + (votes[r.id] === 'down' ? 1 : 0)"
          :my-vote="votes[r.id] ?? null"
          @vote="(d) => vote(r.id, d)"
        />
      </li>
    </ul>

    <div v-if="(hasMore && !error) || loading" class="review-list__more">
      <AppButton variant="outline" :loading="loading" @click="emit('load-more')">Daha fazla yorum göster</AppButton>
    </div>
  </section>
</template>

<style scoped lang="scss">
.review-list {
  &__head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }

  &__title {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-xl);

    :deep(svg) {
      color: var(--color-primary);
    }
  }

  &__tools {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__more {
    display: flex;
    justify-content: center;
    margin-top: var(--space-4);
  }
}
</style>
