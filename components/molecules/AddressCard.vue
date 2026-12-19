<script setup lang="ts">
import type { Address } from '~/types'

/**
 * Adres kartı. Ödeme adımında seçilebilir (radyo), "Adreslerim" sayfasında düzenle/sil/varsayılan yap düğmeleriyle.
 */
interface Props {
  address: Address
  /** Ödeme adımında radyo düğmesiyle seçim */
  selectable?: boolean
  selected?: boolean
  /** Seçilebilir kartlarda radyo grubunun adı */
  name?: string
  /** Düzenle / sil / varsayılan yap düğmelerini gösterir */
  editable?: boolean
  /** Kart üzerindeki işlem sürüyor */
  busy?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selectable: false,
  selected: false,
  name: 'address',
  editable: false,
  busy: false,
})

const emit = defineEmits<{ select: [id: string]; edit: [id: string]; remove: [id: string]; 'set-default': [id: string] }>()

const radioModel = computed({
  get: () => (props.selected ? props.address.id : ''),
  set: () => emit('select', props.address.id),
})
</script>

<template>
  <article class="address-card" :class="{ 'address-card--selected': selected, 'address-card--selectable': selectable }">
    <header class="address-card__header">
      <AppRadio
        v-if="selectable"
        v-model="radioModel"
        :name="name"
        :value="address.id"
        :aria-label="`${address.title} adresini seç`"
      />
      <AppIcon name="map-pin" :size="18" class="address-card__pin" />
      <h3 class="address-card__title">{{ address.title }}</h3>
      <AppBadge v-if="address.isDefault" variant="success" size="sm">Varsayılan</AppBadge>
    </header>

    <address class="address-card__body">
      <strong>{{ address.fullName }}</strong>
      <span>{{ address.line }}</span>
      <span>{{ address.district }} / {{ address.city }} {{ address.postalCode }}</span>
      <span>{{ address.phone }}</span>
    </address>

    <footer v-if="editable" class="address-card__actions">
      <AppButton variant="ghost" size="sm" icon-left="edit" :disabled="busy" @click="emit('edit', address.id)">Düzenle</AppButton>
      <AppButton v-if="!address.isDefault" variant="ghost" size="sm" icon-left="check" :disabled="busy" @click="emit('set-default', address.id)">
        Varsayılan yap
      </AppButton>
      <ConfirmButton
        label="Sil"
        question="Adres silinsin mi?"
        confirm-label="Evet, sil"
        :aria-label="`${address.title} adresini sil`"
        :loading="busy"
        @confirm="emit('remove', address.id)"
      />
    </footer>
  </article>
</template>

<style scoped lang="scss">
.address-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  transition: border-color 0.15s;

  &--selectable {
    cursor: pointer;
  }
  &--selected {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 1px var(--color-primary);
  }

  &__header {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__pin {
    color: var(--color-primary);
  }

  &__title {
    font-size: var(--font-size-md);
  }

  &__body {
    display: flex;
    flex-direction: column;
    font-style: normal;
    font-size: var(--font-size-sm);
    line-height: 1.6;

    strong {
      color: var(--color-text-strong);
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin: 0 calc(var(--space-3) * -1) calc(var(--space-2) * -1);
  }
}
</style>
