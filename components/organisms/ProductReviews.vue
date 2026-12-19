<script setup lang="ts">
import type { PaginatedResponse, Product, Review, ReviewSort } from '~/types'

/**
 * Ürün detayındaki yorumlar: puan özeti, sıralanabilir liste, "Daha fazla" ve yorum formu.
 * İlk 5 örnek yorum API'den SSR ile gelir (arama motorları da görür). Kullanıcı yorumları Firestore'dadır;
 * SDK büyük olduğu için bölüme yaklaşılınca yüklenir ve aynı sıralamayla listeye karıştırılır.
 */
interface Props {
  product: Product
}

const props = defineProps<Props>()

const PAGE = 5
const API_MAX = 50 // API'nin tek istekte verdiği en fazla yorum
const sort = ref<ReviewSort>('newest')
const limit = ref(PAGE)
watch(sort, () => (limit.value = PAGE))

const { data, status, error, refresh } = useApi<PaginatedResponse<Review>>(() => `/products/${props.product.slug}/reviews`, {
  query: { sort, limit: computed(() => Math.min(limit.value, API_MAX)) },
  key: `reviews-${props.product.slug}`,
})

const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()
const route = useRoute()
const { listProductReviews } = useReviews()

const userReviews = ref<Review[]>([])
let loadingUserReviews: Promise<void> | null = null
function loadUserReviews(): Promise<void> {
  loadingUserReviews ??= listProductReviews(props.product.id)
    .then((list) => {
      userReviews.value = list
    })
    .catch((error: unknown) => {
      loadingUserReviews = null // sonraki çağrı yeniden dener
      throw error
    })
  return loadingUserReviews
}

const COMPARE: Record<ReviewSort, (a: Review, b: Review) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'rating-desc': (a, b) => b.rating - a.rating,
  'rating-asc': (a, b) => a.rating - b.rating,
}
// Her iki liste de aynı ölçütle sıralı olduğundan birleşimin ilk N kaydı doğrudur
const reviews = computed(() =>
  [...userReviews.value, ...(data.value?.data ?? [])].sort(COMPARE[sort.value]).slice(0, limit.value),
)
const total = computed(() => (data.value?.meta.total ?? 0) + userReviews.value.length)
const count = computed(() => props.product.reviewCount + userReviews.value.length)
const average = computed(() => {
  const sum = userReviews.value.reduce((n, r) => n + r.rating, props.product.rating * props.product.reviewCount)
  return count.value ? sum / count.value : 0
})

// --- Yorum yazma ---
const myReview = computed(() => userReviews.value.find((r) => r.userId === auth.user?.uid))
const writing = ref(false)
const root = ref<HTMLElement | null>(null)

/** Misafire giriş modalını açar; girişten (veya üye olduktan) sonra form `?yorum=yaz` ile kendiliğinden açılır */
async function write(): Promise<void> {
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) {
    ui.openLogin(`/urun/${props.product.slug}?yorum=yaz`)
    return
  }
  try {
    await loadUserReviews() // daha önce yazdıysa form o yorumla açılmalı
  } catch (error) {
    toast.error(getFirebaseErrorMessage(error, 'Yorum formu açılamadı, lütfen tekrar deneyin.'))
    return
  }
  writing.value = true
  await nextTick()
  const form = root.value?.querySelector<HTMLElement>('form')
  form?.scrollIntoView({ block: 'center' })
  form?.querySelector<HTMLElement>('[name="title"]')?.focus({ preventScroll: true })
}

function onSaved(review: Review): void {
  userReviews.value = [review, ...userReviews.value.filter((r) => r.id !== review.id)]
  writing.value = false
}

let observer: IntersectionObserver | null = null
onMounted(() => {
  if (root.value) {
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer?.disconnect()
        // Ulaşılamazsa örnek yorumlar yine görünür
        loadUserReviews().catch((error: unknown) => console.warn('[firebase] Yorumlar yüklenemedi:', firebaseErrorCode(error) ?? error))
      },
      { rootMargin: '300px' },
    )
    observer.observe(root.value)
  }
  // Giriş modalından dönüldüğünde sayfa yeniden kurulmaz, yalnızca sorgu ve oturum değişir
  watch(
    () => route.query.yorum === 'yaz' && auth.isLoggedIn,
    (shouldWrite) => {
      if (shouldWrite) void write()
    },
    { immediate: true },
  )
})
onBeforeUnmount(() => observer?.disconnect())

defineExpose({ write })
</script>

<template>
  <section id="yorumlar" ref="root" class="product-reviews" aria-label="Yorumlar">
    <!-- Başlık, sıralama ve "Yorum Yap" ReviewList'in içinde -->
    <div class="product-reviews__body">
      <RatingSummary :average="average" :count="count" class="product-reviews__summary" />
      <ReviewList
        v-model:sort="sort"
        :reviews="reviews"
        :total="total"
        :loading="status === 'pending'"
        :error="error ? getApiErrorMessage(error) : ''"
        :write-label="myReview ? 'Yorumumu Düzenle' : 'Yorum Yap'"
        @write="write"
        @load-more="limit += PAGE"
        @retry="refresh()"
      >
        <template #form>
          <ReviewForm
            v-if="writing && auth.isLoggedIn"
            :target="toReviewTarget(product)"
            :review="myReview"
            @saved="onSaved"
            @cancel="writing = false"
          />
        </template>
      </ReviewList>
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
