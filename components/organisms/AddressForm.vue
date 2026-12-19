<script setup lang="ts">
import type { Address } from '~/types'
import type { AddressInput } from '~/composables/useAddresses'

/** Yeni adres veya `address` verilirse düzenleme. Kaydı kendisi yapar, kaydedilen adresi `saved` ile bildirir. */
interface Props {
  address?: Address
  /** Daha önce adres varsa "Vazgeç" gösterilir */
  cancellable?: boolean
}

const props = withDefaults(defineProps<Props>(), { address: undefined, cancellable: false })

const emit = defineEmits<{ saved: [address: Address]; cancel: [] }>()

const auth = useAuthStore()
const { createAddress, updateAddress } = useAddresses()
const submitError = ref('')
const cityOptions = CITIES.map((c) => ({ value: c, label: c }))

const { values, errorOf, touch, submitting, handleSubmit } = useFormValidation(
  {
    title: props.address?.title ?? '',
    fullName: props.address?.fullName ?? auth.user?.displayName ?? '',
    phone: props.address?.phone ?? '',
    postalCode: props.address?.postalCode ?? '',
    city: props.address?.city ?? '',
    district: props.address?.district ?? '',
    line: props.address?.line ?? '',
    isDefault: props.address?.isDefault ?? false,
  },
  {
    title: [rules.required('Adrese bir ad verin (ör. Ev).'), rules.maxLength(30)],
    fullName: [rules.required('Teslim alacak kişiyi girin.'), rules.minLength(3), rules.maxLength(80)],
    phone: [rules.required('Cep telefonu girin.'), rules.phone()],
    postalCode: [rules.required('Posta kodu girin.'), rules.postalCode()],
    city: [rules.required('İl seçin.')],
    district: [rules.required('İlçe girin.'), rules.maxLength(50)],
    line: [rules.required('Açık adresi girin.'), rules.minLength(10, 'Mahalle, sokak ve kapı numarasını yazın.'), rules.maxLength(250)],
  },
)

const onSubmit = handleSubmit(async (v) => {
  submitError.value = ''
  try {
    const input: AddressInput = {
      title: v.title.trim(),
      fullName: v.fullName.trim(),
      phone: formatPhone(v.phone),
      city: v.city,
      district: v.district.trim(),
      line: v.line.trim(),
      postalCode: v.postalCode.trim(),
      isDefault: v.isDefault,
    }
    emit('saved', props.address ? await updateAddress(props.address.id, input) : await createAddress(input))
  } catch (error) {
    submitError.value = getFirebaseErrorMessage(error, 'Adres kaydedilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <form class="address-form" method="post" novalidate :aria-label="address ? 'Adresi düzenle' : 'Yeni adres'" @submit="onSubmit">
    <FormAlert class="address-form__wide" :message="submitError" />

    <FormField v-slot="{ id, describedBy, invalid }" label="Adres başlığı" required hint="Ev, iş yeri gibi" :error="errorOf('title')">
      <AppInput :id="id" v-model="values.title" name="title" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('title')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Ad soyad" required :error="errorOf('fullName')">
      <AppInput :id="id" v-model="values.fullName" name="fullName" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('fullName')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Cep telefonu" required :error="errorOf('phone')">
      <AppInput :id="id" v-model="values.phone" type="tel" name="phone" autocomplete="tel" placeholder="05XX XXX XX XX" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('phone')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="Posta kodu" required :error="errorOf('postalCode')">
      <AppInput :id="id" v-model="values.postalCode" name="postalCode" inputmode="numeric" maxlength="5" autocomplete="postal-code" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('postalCode')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="İl" required :error="errorOf('city')">
      <AppSelect :id="id" v-model="values.city" name="city" placeholder="İl seçin" autocomplete="address-level1" :options="cityOptions" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('city')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" label="İlçe" required :error="errorOf('district')">
      <AppInput :id="id" v-model="values.district" name="district" autocomplete="address-level2" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('district')" />
    </FormField>
    <FormField v-slot="{ id, describedBy, invalid }" class="address-form__wide" label="Açık adres" required :error="errorOf('line')">
      <AppTextarea :id="id" v-model="values.line" name="line" :rows="3" :maxlength="250" autocomplete="street-address" placeholder="Mahalle, sokak, bina ve kapı no" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('line')" />
    </FormField>

    <!-- Varsayılanı kaldırmanın yolu başka bir adresi varsayılan yapmaktır -->
    <p v-if="address?.isDefault" class="address-form__wide">Bu sizin varsayılan adresiniz.</p>
    <AppCheckbox v-else v-model="values.isDefault" name="isDefault" label="Varsayılan adresim olsun" />

    <div class="address-form__wide address-form__actions">
      <AppButton type="submit" size="lg" :loading="submitting">Adresi Kaydet</AppButton>
      <AppButton v-if="cancellable" variant="ghost" size="lg" :disabled="submitting" @click="emit('cancel')">Vazgeç</AppButton>
    </div>
  </form>
</template>

<style scoped lang="scss">
.address-form {
  display: grid;
  gap: var(--space-4);

  @include tablet {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }

  &__wide {
    grid-column: 1 / -1;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
}
</style>
