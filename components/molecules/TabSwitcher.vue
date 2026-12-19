<script setup lang="ts">
import type { IconName } from '~/utils/icons'

interface Tab {
  key: string
  label: string
  icon?: IconName
}

interface Props {
  tabs: Tab[]
  /** pill: ana sayfa vitrin sekmeleri (kırmızı dolgu) · underline: giriş/kayıt sekmeleri · card: kampanya sayfası büyük butonlar */
  variant?: 'pill' | 'underline' | 'card'
  /** Sekme panellerinin id öneki; panel id'si `${idPrefix}-panel-${key}` olur */
  idPrefix?: string
  label?: string
}

const props = withDefaults(defineProps<Props>(), { variant: 'pill', idPrefix: undefined, label: 'Sekmeler' })

const model = defineModel<string>({ required: true })
// useId setup sırasında (computed dışında) çağrılmalı
const autoId = useId()
const prefix = computed(() => props.idPrefix ?? `tabs-${autoId}`)
const buttons = ref<HTMLButtonElement[]>([])

/** WAI-ARIA sekme deseni: ok tuşlarıyla gezinme, Home/End */
function onKey(event: KeyboardEvent, index: number): void {
  const last = props.tabs.length - 1
  const map: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }
  const target = map[event.key]
  if (target === undefined) return
  event.preventDefault()
  const next = target > last ? 0 : target < 0 ? last : target
  const tab = props.tabs[next]
  if (!tab) return
  model.value = tab.key
  buttons.value[next]?.focus()
}
</script>

<template>
  <div class="tabs" :class="`tabs--${variant}`" role="tablist" :aria-label="label">
    <button
      v-for="(tab, i) in tabs"
      :id="`${prefix}-tab-${tab.key}`"
      :key="tab.key"
      ref="buttons"
      type="button"
      role="tab"
      class="tabs__tab"
      :class="{ 'tabs__tab--active': model === tab.key }"
      :aria-selected="model === tab.key"
      :aria-controls="`${prefix}-panel-${tab.key}`"
      :tabindex="model === tab.key ? 0 : -1"
      @click="model = tab.key"
      @keydown="onKey($event, i)"
    >
      <AppIcon v-if="tab.icon" :name="tab.icon" :size="variant === 'card' ? 28 : 16" />
      <span>{{ tab.label }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  scrollbar-width: none;

  &__tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    flex-shrink: 0;
    border: 0;
    background: none;
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
    white-space: nowrap;

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  // Vitrin sekmeleri: aktif olan kırmızı zemin, eğri kenarlı
  &--pill &__tab {
    height: 38px;
    padding: 0 var(--space-5);
    border-radius: 19px 19px 19px 4px;
    background: var(--color-bg-soft);

    &--active {
      background: var(--color-primary);
      color: #fff;
    }
  }

  // Giriş/kayıt: kırmızı alt çizgi
  &--underline {
    gap: 0;
    border-bottom: 1px solid var(--color-border);
  }
  &--underline &__tab {
    flex: 1;
    height: 50px;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    text-transform: uppercase;
    color: var(--color-text-muted);

    &--active {
      border-bottom-color: var(--color-primary);
      color: var(--color-primary);
    }
  }

  // Kampanyalar: ikonlu büyük kartlar
  &--card {
    gap: var(--space-3);
  }
  &--card &__tab {
    flex-direction: column;
    flex: 1;
    min-width: 130px;
    padding: var(--space-4);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-lg);
    color: var(--color-primary);

    &--active {
      background: var(--color-primary);
      color: #fff;
    }
  }
}
</style>
