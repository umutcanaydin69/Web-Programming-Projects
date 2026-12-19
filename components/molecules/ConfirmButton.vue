<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** Geri alınamayan işlemler (silme, iptal) için iki adımlı düğme: önce sorar, onaylanınca `confirm` yayar. */
interface Props {
  label: string
  question: string
  confirmLabel: string
  icon?: IconName
  loading?: boolean
  /** Aynı düğme listede tekrarlanınca ekran okuyucu ayırt etsin (ör. "Ev adresini sil") */
  ariaLabel?: string
}

withDefaults(defineProps<Props>(), { icon: 'trash', loading: false, ariaLabel: undefined })

const emit = defineEmits<{ confirm: [] }>()

const asking = ref(false)
const root = ref<HTMLElement | null>(null)

/** Düğmeler yer değiştirince klavye odağı kaybolmasın */
async function setAsking(value: boolean): Promise<void> {
  asking.value = value
  await nextTick()
  root.value?.querySelector<HTMLElement>(value ? '[data-cancel]' : 'button')?.focus()
}
</script>

<template>
  <div ref="root" class="confirm-button" @keydown.esc="asking && setAsking(false)">
    <template v-if="asking">
      <span role="alert">{{ question }}</span>
      <AppButton size="sm" :loading="loading" @click="emit('confirm')">{{ confirmLabel }}</AppButton>
      <AppButton size="sm" variant="ghost" data-cancel :disabled="loading" @click="setAsking(false)">Vazgeç</AppButton>
    </template>
    <AppButton v-else size="sm" variant="ghost" :icon-left="icon" :aria-label="ariaLabel" @click="setAsking(true)">{{ label }}</AppButton>
  </div>
</template>

<style scoped lang="scss">
.confirm-button {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
}
</style>
