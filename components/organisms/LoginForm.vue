<script setup lang="ts">
/** E-posta/şifre ile giriş. Giriş sayfası ve (Adım 16'da) giriş modalı ortak kullanır; yönlendirmeyi üst bileşen yapar. */
const emit = defineEmits<{ success: [] }>()

const { login } = useAuth()
const submitError = ref('')

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  { email: '', password: '', remember: true },
  {
    email: [rules.required('E-posta adresinizi girin.'), rules.email()],
    password: [rules.required('Şifrenizi girin.')],
  },
)

const onSubmit = handleSubmit(async (input) => {
  submitError.value = ''
  try {
    await login(input)
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Giriş yapılamadı, lütfen tekrar deneyin.')
    return
  }
  emit('success')
})
</script>

<template>
  <form class="login-form" method="post" novalidate @submit="onSubmit">
    <FormAlert :message="submitError" />

    <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" required :error="errorOf('email')">
      <AppInput :id="id" v-model="values.email" type="email" name="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('email')" />
    </FormField>

    <FormField v-slot="{ id, describedBy, invalid }" label="Şifre" required :error="errorOf('password')">
      <AppInput :id="id" v-model="values.password" type="password" name="password" autocomplete="current-password" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('password')" />
    </FormField>

    <div class="login-form__row">
      <AppCheckbox v-model="values.remember" name="remember" label="Beni hatırla" />
      <AppLink to="/sifremi-unuttum" variant="underline">Şifremi unuttum</AppLink>
    </div>

    <AppButton type="submit" size="lg" block uppercase :loading="submitting">Giriş yap</AppButton>
  </form>
</template>

<style scoped lang="scss">
.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }
}
</style>
