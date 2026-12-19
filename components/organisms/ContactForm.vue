<script setup lang="ts">
import type { ApiResponse, ContactReceipt, ContactRequest, SelectOption } from '~/types'

/** İletişim formu: istemcide useFormValidation, sunucuda POST /api/contact doğrular. */
const MESSAGE_MAX = 1000

const subjects: SelectOption[] = [
  { value: 'siparis', label: 'Sipariş ve kargo' },
  { value: 'iade', label: 'İade ve değişim' },
  { value: 'urun', label: 'Ürün bilgisi' },
  { value: 'uyelik', label: 'Üyelik' },
  { value: 'diger', label: 'Diğer' },
]

const { values, errorOf, touch, reset, submitting, handleSubmit } = useFormValidation(
  { name: '', email: '', phone: '', subject: '', message: '', consent: false },
  {
    name: [rules.required('Adınızı ve soyadınızı girin.'), rules.minLength(3), rules.maxLength(80)],
    email: [rules.required('E-posta adresinizi girin.'), rules.email(), rules.maxLength(120)],
    phone: [rules.phone()],
    subject: [rules.required('Bir konu seçin.')],
    message: [rules.required('Mesajınızı yazın.'), rules.minLength(20), rules.maxLength(MESSAGE_MAX)],
    consent: [rules.required('Devam etmek için onay vermelisiniz.')],
  },
)

const { $api } = useNuxtApp()
const ticketNo = ref('')
const submitError = ref('')

// Sayfa SSG: JavaScript yüklenmeden basılan "Gönder" formu yerel olarak göndermesin
const ready = ref(false)
onMounted(() => (ready.value = true))

const onSubmit = handleSubmit(async ({ name, email, phone, subject, message }) => {
  submitError.value = ''
  try {
    const body: ContactRequest = { name, email, phone, subject: subject as ContactRequest['subject'], message }
    const res = await $api<ApiResponse<ContactReceipt>>('/contact', { method: 'POST', body })
    ticketNo.value = res.data.ticketNo
    reset()
  } catch (error) {
    submitError.value = getApiErrorMessage(error, 'Mesajınız gönderilemedi, lütfen tekrar deneyin.')
  }
})
</script>

<template>
  <div class="contact-form">
    <EmptyState v-if="ticketNo" role="status" icon="check" title="Mesajınız alındı" :description="`Talep numaranız: ${ticketNo}. Bu bir eğitim projesidir; mesajınız kaydedilmez ve yanıt gönderilmez.`">
      <AppButton variant="outline" @click="ticketNo = ''">Yeni mesaj yaz</AppButton>
    </EmptyState>

    <form v-else class="contact-form__form" method="post" novalidate @submit="onSubmit">
      <FormField v-slot="{ id, describedBy, invalid }" label="Ad soyad" required :error="errorOf('name')">
        <AppInput :id="id" v-model="values.name" name="name" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('name')" />
      </FormField>

      <FormField v-slot="{ id, describedBy, invalid }" label="E-posta" required :error="errorOf('email')">
        <AppInput :id="id" v-model="values.email" type="email" name="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('email')" />
      </FormField>

      <FormField v-slot="{ id, describedBy, invalid }" label="Cep telefonu" hint="İsteğe bağlı" :error="errorOf('phone')">
        <AppInput :id="id" v-model="values.phone" type="tel" name="phone" autocomplete="tel" placeholder="05XX XXX XX XX" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('phone')" />
      </FormField>

      <FormField v-slot="{ id, describedBy, invalid }" label="Konu" required :error="errorOf('subject')">
        <AppSelect :id="id" v-model="values.subject" name="subject" :options="subjects" placeholder="Konu seçin" :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('subject')" />
      </FormField>

      <FormField v-slot="{ id, describedBy, invalid }" class="contact-form__wide" label="Mesajınız" required :error="errorOf('message')">
        <AppTextarea :id="id" v-model="values.message" name="message" :rows="6" :maxlength="MESSAGE_MAX" show-count :invalid="invalid" :aria-describedby="describedBy" aria-required="true" @blur="touch('message')" />
      </FormField>

      <div class="contact-form__wide">
        <AppCheckbox v-model="values.consent" name="consent" :invalid="Boolean(errorOf('consent'))" aria-describedby="contact-consent-error" aria-required="true">
          Bilgilerimin talebimin yanıtlanması için işlenmesini kabul ediyorum.
        </AppCheckbox>
        <p id="contact-consent-error" class="contact-form__error">{{ errorOf('consent') }}</p>
        <AppLink to="/gizlilik-politikasi" variant="underline">Gizlilik Politikası</AppLink>
      </div>

      <p v-if="submitError" class="contact-form__wide contact-form__error" role="alert">{{ submitError }}</p>

      <div class="contact-form__wide">
        <AppButton type="submit" size="lg" icon-left="mail" :loading="submitting" :disabled="!ready">Gönder</AppButton>
      </div>
    </form>
  </div>
</template>

<style scoped lang="scss">
.contact-form {
  &__form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);

    @include tablet {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__wide {
    grid-column: 1 / -1;
  }

  &__error {
    font-size: var(--font-size-sm);
    color: var(--color-primary);
  }
}
</style>
