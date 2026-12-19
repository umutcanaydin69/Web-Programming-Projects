<script setup lang="ts">
import type { Address } from '~/types'

useSeoMeta({ title: 'Adreslerim | BKM Kitap Klon', robots: 'noindex' })

const { listAddresses, removeAddress, setDefaultAddress } = useAddresses()
const toast = useToast()
const { data: addresses, loading, error, load } = useLoad(listAddresses, 'Adresleriniz yüklenemedi.')

/** 'new': yeni adres formu, Address: düzenleme, null: liste */
const editing = ref<Address | 'new' | null>(null)
const busyId = ref('')

const find = (id: string): Address | undefined => addresses.value?.find((a) => a.id === id)

async function onSaved(): Promise<void> {
  editing.value = null
  toast.success('Adresiniz kaydedildi.')
  await load()
}

/** Kart üzerindeki tek dokunuşluk işlemler (sil, varsayılan yap) */
async function run(id: string, action: () => Promise<void>, success: string, failure: string): Promise<void> {
  if (busyId.value) return
  busyId.value = id
  try {
    await action()
    toast.success(success)
    addresses.value = await listAddresses()
  } catch (cause) {
    toast.error(getFirebaseErrorMessage(cause, failure))
  } finally {
    busyId.value = ''
  }
}

const onRemove = (id: string): Promise<void> =>
  run(id, () => removeAddress(id), 'Adres silindi.', 'Adres silinemedi, lütfen tekrar deneyin.')

async function onSetDefault(id: string): Promise<void> {
  const address = find(id)
  if (address) await run(id, () => setDefaultAddress(address), 'Varsayılan adresiniz değişti.', 'Varsayılan adres değiştirilemedi.')
}
</script>

<template>
  <section class="addresses">
    <header class="addresses__header">
      <AppHeading :level="1" size="lg">Adreslerim</AppHeading>
      <AppButton v-if="!editing && addresses?.length" icon-left="plus" @click="editing = 'new'">Yeni Adres</AppButton>
    </header>

    <AddressForm v-if="editing" :address="editing === 'new' ? undefined : editing" cancellable @saved="onSaved" @cancel="editing = null" />
    <div v-else-if="loading" aria-busy="true"><AppSkeleton height="160px" /></div>
    <EmptyState v-else-if="error" icon="alert" title="Adresleriniz yüklenemedi" :description="error" action-label="Tekrar Dene" @action="load" />
    <EmptyState
      v-else-if="!addresses?.length"
      icon="map-pin"
      title="Kayıtlı adresiniz yok"
      description="Adres ekleyerek siparişlerinizi daha hızlı tamamlayabilirsiniz."
      action-label="Adres Ekle"
      @action="editing = 'new'"
    />
    <ul v-else class="addresses__list">
      <li v-for="address in addresses" :key="address.id">
        <AddressCard
          :address="address"
          editable
          :busy="busyId === address.id"
          @edit="(id) => (editing = find(id) ?? null)"
          @remove="onRemove"
          @set-default="onSetDefault"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
.addresses {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__list {
    display: grid;
    gap: var(--space-3);

    @include desktop {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
