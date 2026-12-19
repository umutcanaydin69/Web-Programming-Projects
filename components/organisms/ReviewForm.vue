<script setup lang="ts">
import type { Review } from '~/types'
import type { ReviewTarget } from '~/composables/useReviews'

/** Yorum yazma ve düzenleme: ürün detayında ve "Yorumlarım" sayfasında kullanılır. Kaydı kendisi yapar. */
interface Props {
  target: ReviewTarget
  /** Verilirse form bu yorumla dolu açılır */
  review?: Review
}

const props = defineProps<Props>()
const emit = defineEmits<{ saved: [review: Review]; cancel: [] }>()

const { saveReview } = useReviews()
const toast = useToast()
const submitError = ref('')

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  { rating: props.review?.rating ?? 0, title: props.review?.title ?? '', comment: props.review?.comment ?? '' },
  {
    rating: [(value) => Number(value) >= 1 || 'Yıldızlara dokunarak puan verin.'],
    title: [rules.required('Yorumunuza bir başlık yazın.'), rules.maxLength(100)],
    comment: [rules.required('Yorumunuzu yazın.'), rules.minLength(10), rules.maxLength(2000)],
  },
)

const onSubmit = handleSubmit(async (input) => {
  submitError.value = ''
  try {
    const saved = await saveReview(props.target, input)
    toast.success(props.review ? 'Yorumunuz güncellendi.' : 'Yorumunuz yayınlandı, teşekkürler!')
    emit('saved', saved)
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Yorumunuz kaydedilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <form class="review-form" method="post" novalidate :aria-label="`${target.productTitle} için yorum`" @submit="onSubmit">
    <FormAlert :message="submitError" />
    <div>
      <p class="review-form__label">Puanınız <span aria-hidden="true">*</span></p>
      <AppRating v-model="values.rating" interactive size="lg" color="gold" />
      <p v-if="errorOf('rating')" class="review-form__error" role="alert">{{ errorOf('rating') }}</p>
    </div>
    <FormField v-slot="{ id, describedBy, invalid }" label="Başlık" required :error="errorOf('title')">
      <AppInput :id="id" v-model="values.title" name="title" maxlength="100" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('title')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Yorumunuz" required hint="Adınız ve soyadınızın baş harfiyle herkese açık yayınlanır." :error="errorOf('comment')">
      <AppTextarea :id="id" v-model="values.comment" name="comment" :rows="4" :maxlength="2000" show-count :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('comment')" />
    </FormField>
    <div class="review-form__actions">
      <AppButton type="submit" size="lg" :loading="submitting">{{ review ? 'Yorumu Güncelle' : 'Yorumu Gönder' }}</AppButton>
      <AppButton variant="ghost" size="lg" :disabled="submitting" @click="emit('cancel')">Vazgeç</AppButton>
    </div>
  </form>
</template>

<style scoped lang="scss">
.review-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);

  &__label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);

    span {
      color: var(--color-primary);
    }
  }

  &__error {
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
}
</style>
