<script setup lang="ts">
/** Şifre değiştirme: önce mevcut şifre doğrulanır. */
const { changePassword } = useAuth()
const toast = useToast()
const submitError = ref('')

const { values, errorOf, touch, submitting, reset, handleSubmit } = useFormValidation(
  { currentPassword: '', newPassword: '', newPasswordRepeat: '' },
  {
    currentPassword: [rules.required('Mevcut şifrenizi girin.')],
    newPassword: [rules.required('Yeni bir şifre belirleyin.'), rules.minLength(8), rules.password()],
    newPasswordRepeat: [rules.required('Yeni şifrenizi tekrar girin.'), rules.sameAs('newPassword', 'Şifreler eşleşmiyor.')],
  },
)

const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
  submitError.value = ''
  try {
    await changePassword(currentPassword, newPassword)
    reset()
    toast.success('Şifreniz değiştirildi.')
  } catch (error) {
    // Genel mesaj e-postadan da söz eder; burada yanlış olabilecek tek şey mevcut şifredir
    const wrongPassword = ['auth/invalid-credential', 'auth/wrong-password'].includes(firebaseErrorCode(error) ?? '')
    submitError.value = wrongPassword
      ? 'Mevcut şifreniz hatalı.'
      : getFirebaseErrorMessage(error, 'Şifreniz değiştirilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <form class="password-form" method="post" novalidate aria-label="Şifre değiştir" @submit="onSubmit">
    <FormAlert :message="submitError" />
    <FormField v-slot="{ id, describedBy, invalid }" label="Mevcut şifre" required :error="errorOf('currentPassword')">
      <AppInput :id="id" v-model="values.currentPassword" type="password" name="currentPassword" autocomplete="current-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('currentPassword')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Yeni şifre" required hint="En az 8 karakter, bir harf ve bir rakam" :error="errorOf('newPassword')">
      <AppInput :id="id" v-model="values.newPassword" type="password" name="newPassword" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('newPassword')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Yeni şifre tekrarı" required :error="errorOf('newPasswordRepeat')">
      <AppInput :id="id" v-model="values.newPasswordRepeat" type="password" name="newPasswordRepeat" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('newPasswordRepeat')" />
    </FormField>
    <AppButton type="submit" size="lg" variant="outline" :loading="submitting">Şifreyi Değiştir</AppButton>
  </form>
</template>

<style scoped lang="scss">
.password-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
