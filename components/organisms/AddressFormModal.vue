<script setup lang="ts">
import type { Address } from '~/types'

/** Adres ekleme/düzenleme modalı: `ui.openAddressModal()` açar. Ödeme ve "Adreslerim" sayfaları ortak kullanır. */
interface Props {
  /** Verilirse bu adres düzenlenir */
  address?: Address
}

withDefaults(defineProps<Props>(), { address: undefined })
const emit = defineEmits<{ saved: [address: Address] }>()

const ui = useUiStore()

function onSaved(address: Address): void {
  ui.closeOverlays()
  emit('saved', address)
}

onBeforeUnmount(() => {
  ui.addressModalOpen = false // sayfadan çıkınca açık kalmasın
})
</script>

<template>
  <ModalDialog v-model:open="ui.addressModalOpen" :title="address ? 'Adresi Düzenle' : 'Yeni Adres'" width="680px" :close-on-overlay="false">
    <AddressForm :address="address" cancellable @saved="onSaved" @cancel="ui.closeOverlays()" />
  </ModalDialog>
</template>
