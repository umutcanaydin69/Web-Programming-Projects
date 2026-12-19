<script setup lang="ts">
import type { Address } from '~/types'

// Ödeme 1. adım: kayıtlı adreslerden seçim veya yeni adres.
const checkout = useCheckoutStore()
const { listAddresses } = useAddresses()

const addresses = ref<Address[]>([])
const selectedId = ref('')
const loading = ref(true)
const loadError = ref('')
const adding = ref(false)

async function load(): Promise<void> {
  loading.value = true
  loadError.value = ''
  try {
    addresses.value = await listAddresses()
    // Taslaktaki adres silinmiş olabilir; o zaman varsayılan (listenin başı) seçilir
    const current = addresses.value.find((a) => a.id === checkout.address?.id) ?? addresses.value[0]
    selectedId.value = current?.id ?? ''
  } catch (error) {
    loadError.value = getFirebaseErrorMessage(error, 'Adresleriniz yüklenemedi.')
  } finally {
    loading.value = false
  }
}
void load()

async function onSaved(address: Address): Promise<void> {
  adding.value = false
  checkout.setAddress(address)
  await load()
}

async function onContinue(): Promise<void> {
  const address = addresses.value.find((a) => a.id === selectedId.value)
  if (!address) return
  checkout.setAddress(address)
  await navigateTo('/odeme/kargo')
}
</script>

<template>
  <section class="address-step">
    <AppHeading :level="1" size="lg">Teslimat Adresi</AppHeading>

    <div v-if="loading" aria-busy="true"><AppSkeleton height="140px" /></div>

    <template v-else-if="loadError">
      <FormAlert :message="loadError" />
      <AppButton variant="outline" @click="load">Tekrar Dene</AppButton>
    </template>

    <AddressForm v-else-if="adding || addresses.length === 0" :cancellable="addresses.length > 0" @saved="onSaved" @cancel="adding = false" />

    <template v-else>
      <div class="address-step__list" role="radiogroup" aria-label="Teslimat adresi">
        <AddressCard
          v-for="address in addresses"
          :key="address.id"
          :address="address"
          selectable
          name="shippingAddress"
          :selected="address.id === selectedId"
          @select="selectedId = $event"
          @click="selectedId = address.id"
        />
      </div>
      <div class="address-step__actions">
        <AppButton variant="outline" size="lg" icon-left="plus" @click="adding = true">Yeni Adres Ekle</AppButton>
        <AppButton size="lg" icon-right="chevron-right" @click="onContinue">Kargoya Geç</AppButton>
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
.address-step {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__list {
    display: grid;
    gap: var(--space-3);

    @include desktop {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-3);
  }
}
</style>
