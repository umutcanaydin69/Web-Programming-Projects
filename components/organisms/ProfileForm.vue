<script setup lang="ts">
import type { User } from '~/types'

/** Ad soyad ve telefon. E-posta giriş kimliği olduğu için burada değiştirilemez. */
interface Props {
  profile: User
}

const props = defineProps<Props>()

const { updateProfile } = useAuth()
const toast = useToast()
const submitError = ref('')

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  { displayName: props.profile.displayName, phone: props.profile.phone ?? '' },
  {
    displayName: [rules.required('Adınızı ve soyadınızı girin.'), rules.minLength(3), rules.maxLength(80)],
    phone: [rules.phone()],
  },
)

const onSubmit = handleSubmit(async (input) => {
  submitError.value = ''
  try {
    const saved = await updateProfile(input)
    values.value = { displayName: saved.displayName, phone: saved.phone ?? '' }
    toast.success('Bilgileriniz güncellendi.')
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Bilgileriniz kaydedilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <form class="profile-form" method="post" novalidate aria-label="Kişisel bilgiler" @submit="onSubmit">
    <FormAlert :message="submitError" />
    <FormField v-slot="{ id, describedBy }" label="E-posta" hint="Giriş yaptığınız adres değiştirilemez.">
      <AppInput :id="id" :model-value="profile.email" type="email" disabled :aria-describedby="describedBy" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Ad soyad" required :error="errorOf('displayName')">
      <AppInput :id="id" v-model="values.displayName" name="displayName" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('displayName')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Cep telefonu" hint="İsteğe bağlı" :error="errorOf('phone')">
      <AppInput :id="id" v-model="values.phone" type="tel" name="phone" autocomplete="tel" placeholder="05XX XXX XX XX" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('phone')" />
    </FormField>
    <AppButton type="submit" size="lg" :loading="submitting">Kaydet</AppButton>
  </form>
</template>

<style scoped lang="scss">
.profile-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
</style>
