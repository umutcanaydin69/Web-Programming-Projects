<script setup lang="ts">
/** Üye kaydı. Başarılı olunca kullanıcı girişli durumdadır. */
const emit = defineEmits<{ success: [] }>()

const { register } = useAuth()
const submitError = ref('')

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  { displayName: '', email: '', password: '', passwordRepeat: '', terms: false },
  {
    displayName: [rules.required('Adınızı ve soyadınızı girin.'), rules.minLength(3), rules.maxLength(80)],
    email: [rules.required('E-posta adresinizi girin.'), rules.email()],
    password: [rules.required('Bir şifre belirleyin.'), rules.minLength(8), rules.password()],
    passwordRepeat: [rules.required('Şifrenizi tekrar girin.'), rules.sameAs('password', 'Şifreler eşleşmiyor.')],
    terms: [rules.required('Devam etmek için koşulları kabul etmelisiniz.')],
  },
)

const onSubmit = handleSubmit(async ({ displayName, email, password }) => {
  submitError.value = ''
  try {
    await register({ displayName, email, password })
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Kayıt tamamlanamadı, lütfen tekrar deneyin.')
    return
  }
  emit('success')
})
</script>

<template>
  <form class="register-form" method="post" novalidate @submit="onSubmit">
    <FormAlert :message="submitError" />

    <FormField v-slot="{ id, describedBy, invalid }" label="Ad soyad" required :error="errorOf('displayName')">
      <AppInput :id="id" v-model="values.displayName" name="displayName" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('displayName')" />
    </FormField>

    <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" required :error="errorOf('email')">
      <AppInput :id="id" v-model="values.email" type="email" name="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('email')" />
    </FormField>

    <FormField v-slot="{ id, describedBy, invalid }" label="Şifre" required hint="En az 8 karakter, bir harf ve bir rakam" :error="errorOf('password')">
      <AppInput :id="id" v-model="values.password" type="password" name="password" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('password')" />
    </FormField>

    <FormField v-slot="{ id, describedBy, invalid }" label="Şifre tekrarı" required :error="errorOf('passwordRepeat')">
      <AppInput :id="id" v-model="values.passwordRepeat" type="password" name="passwordRepeat" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('passwordRepeat')" />
    </FormField>

    <div>
      <AppCheckbox v-model="values.terms" name="terms" :invalid="Boolean(errorOf('terms'))" aria-describedby="register-terms-error" aria-required="true">
        Kullanım koşullarını ve gizlilik politikasını kabul ediyorum.
      </AppCheckbox>
      <p id="register-terms-error" class="register-form__error">{{ errorOf('terms') }}</p>
      <p class="register-form__links">
        <AppLink to="/kullanim-kosullari" target="_blank" variant="underline">Kullanım koşulları</AppLink>
        <AppLink to="/gizlilik-politikasi" target="_blank" variant="underline">Gizlilik politikası</AppLink>
      </p>
    </div>

    <AppButton type="submit" size="lg" block uppercase :loading="submitting">Üye ol</AppButton>
  </form>
</template>

<style scoped lang="scss">
.register-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__error {
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }

  &__links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-top: var(--space-2);
    font-size: var(--font-size-sm);
  }
}
</style>
