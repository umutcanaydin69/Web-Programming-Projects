<script setup lang="ts">
import type { Review } from '~/types'

useSeoMeta({ title: 'Yorumlarım | BKM Kitap Klon', robots: 'noindex' })

const { listMyReviews, removeReview } = useReviews()
const toast = useToast()
const { data: reviews, loading, error, load } = useLoad(listMyReviews, 'Yorumlarınız yüklenemedi.')

const editingId = ref('')
const removingId = ref('')

function onSaved(saved: Review): void {
  reviews.value = (reviews.value ?? []).map((r) => (r.id === saved.id ? saved : r))
  editingId.value = ''
}

async function onRemove(id: string): Promise<void> {
  if (removingId.value) return
  removingId.value = id
  try {
    await removeReview(id)
    reviews.value = (reviews.value ?? []).filter((r) => r.id !== id)
    toast.success('Yorumunuz silindi.')
  } catch (cause) {
    toast.error(getFirebaseErrorMessage(cause, 'Yorumunuz silinemedi, lütfen tekrar deneyin.'))
  } finally {
    removingId.value = ''
  }
}
</script>

<template>
  <section class="my-reviews">
    <AppHeading :level="1" size="lg">Yorumlarım</AppHeading>

    <div v-if="loading" aria-busy="true"><AppSkeleton height="160px" /></div>
    <EmptyState v-else-if="error" icon="alert" title="Yorumlarınız yüklenemedi" :description="error" action-label="Tekrar Dene" @action="load" />
    <EmptyState
      v-else-if="!reviews?.length"
      icon="comment"
      title="Henüz yorum yazmadınız"
      description="Okuduğunuz kitapların sayfasındaki “Yorum Yap” düğmesiyle düşüncelerinizi paylaşabilirsiniz."
      action-label="Ürünlere Göz At"
      action-to="/cok-satanlar"
    />
    <ul v-else class="my-reviews__list">
      <li v-for="review in reviews" :key="review.id">
        <AppLink :to="`/urun/${review.productSlug}`" strong>{{ review.productTitle }}</AppLink>
        <ReviewForm v-if="editingId === review.id" :target="review" :review="review" @saved="onSaved" @cancel="editingId = ''" />
        <ReviewItem v-else :review="review">
          <template #footer>
            <div class="my-reviews__actions">
              <AppButton variant="ghost" size="sm" icon-left="edit" :aria-label="`${review.productTitle} yorumunu düzenle`" @click="editingId = review.id">Düzenle</AppButton>
              <ConfirmButton
                label="Sil"
                question="Yorum silinsin mi?"
                confirm-label="Evet, sil"
                :aria-label="`${review.productTitle} yorumunu sil`"
                :loading="removingId === review.id"
                @confirm="onRemove(review.id)"
              />
            </div>
          </template>
        </ReviewItem>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.my-reviews {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__list {
    display: grid;
    gap: var(--space-4);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
}
</style>
