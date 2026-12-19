<script setup lang="ts">
/** Şifre sıfırlama e-postası ister. Yeni şifre, e-postadaki bağlantıyla Firebase'in kendi sayfasında belirlenir. */
const { resetPassword } = useAuth()
const submitError = ref('')
const sentTo = ref('')

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  { email: '' },
  { email: [rules.required('E-posta adresinizi girin.'), rules.email()] },
)

const onSubmit = handleSubmit(async ({ email }) => {
  submitError.value = ''
  try {
    await resetPassword(email)
    sentTo.value = email.trim()
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'E-posta gönderilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <EmptyState
    v-if="sentTo"
    role="status"
    icon="mail"
    title="E-postanızı kontrol edin"
    :description="`${sentTo} adresiyle kayıtlı bir hesap varsa sıfırlama bağlantısı gönderildi. Gelmediyse spam klasörüne bakın.`"
  >
    <AppButton to="/giris">Girişe dön</AppButton>
  </EmptyState>

  <form v-else class="reset-form" method="post" novalidate @submit="onSubmit">
    <FormAlert :message="submitError" />
    <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" required :error="errorOf('email')">
      <AppInput :id="id" v-model="values.email" type="email" name="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('email')" />
    </FormField>
    <AppButton type="submit" size="lg" block uppercase :loading="submitting">Bağlantı gönder</AppButton>
    <AppLink to="/giris" variant="underline" class="reset-form__back">Girişe dön</AppLink>
  </form>
</template>

<style scoped lang="scss">
.reset-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__back {
    align-self: center;
  }
}
</style>
