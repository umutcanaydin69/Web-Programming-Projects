<script setup lang="ts">
import type { FacetOption } from '~/types'

/**
 * Filtre kenar çubuğundaki daraltılabilir grup (Yayınevi, Yazar...).
 * Çoklu seçim: v-model seçili slug dizisidir. Uzun listelerde arama kutusu ve "daha fazla göster" vardır.
 */
interface Props {
  title: string
  options: FacetOption[]
  /** Başlangıçta açık mı */
  open?: boolean
  /** Bu sayıdan fazla seçenek varsa arama kutusu gösterilir */
  searchThreshold?: number
  /** Kapalıyken gösterilecek seçenek sayısı */
  visibleCount?: number
}

const props = withDefaults(defineProps<Props>(), { open: true, searchThreshold: 8, visibleCount: 8 })

const selected = defineModel<string[]>({ default: () => [] })

const isOpen = ref(props.open)
const showAll = ref(false)
const term = ref('')
const panelId = `filter-${useId()}`

const filtered = computed(() => {
  const t = term.value.trim().toLocaleLowerCase('tr-TR')
  return t ? props.options.filter((o) => o.name.toLocaleLowerCase('tr-TR').includes(t)) : props.options
})
const visible = computed(() => (showAll.value || term.value ? filtered.value : filtered.value.slice(0, props.visibleCount)))

function toggle(slug: string, checked: boolean): void {
  selected.value = checked ? [...selected.value, slug] : selected.value.filter((s) => s !== slug)
}
</script>

<template>
  <section class="filter-group">
    <h3 class="filter-group__heading">
      <button
        type="button"
        class="filter-group__toggle"
        :aria-expanded="isOpen"
        :aria-controls="panelId"
        @click="isOpen = !isOpen"
      >
        {{ title }}
        <span v-if="selected.length" class="filter-group__count">{{ selected.length }}</span>
        <AppIcon :name="isOpen ? 'chevron-up' : 'chevron-down'" :size="18" class="filter-group__chevron" />
      </button>
    </h3>

    <div v-show="isOpen" :id="panelId" class="filter-group__panel">
      <AppInput
        v-if="options.length > searchThreshold"
        v-model="term"
        size="sm"
        icon="search"
        :placeholder="`${title} ara`"
        :aria-label="`${title} içinde ara`"
      />
      <ul class="filter-group__list">
        <li v-for="opt in visible" :key="opt.slug">
          <AppCheckbox
            :model-value="selected.includes(opt.slug)"
            @update:model-value="toggle(opt.slug, $event)"
          >
            {{ opt.name }} <span class="filter-group__n">({{ opt.count }})</span>
          </AppCheckbox>
        </li>
        <li v-if="filtered.length === 0" class="filter-group__empty">Sonuç yok</li>
      </ul>
      <button
        v-if="!term && filtered.length > visibleCount"
        type="button"
        class="filter-group__more"
        @click="showAll = !showAll"
      >
        {{ showAll ? 'Daha az göster' : `Tümünü göster (${filtered.length})` }}
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.filter-group {
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);

  &__heading {
    font-size: var(--font-size-md);
  }

  &__toggle {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-1) 0;
    border: 0;
    background: none;
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
    text-align: left;
  }

  &__count {
    display: grid;
    place-items: center;
    min-width: 18px;
    height: 18px;
    padding: 0 4px;
    border-radius: 9px;
    background: var(--color-primary);
    color: #fff;
    font-size: var(--font-size-xs);
  }

  &__chevron {
    margin-left: auto;
    color: var(--color-primary);
  }

  &__panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-top: var(--space-2);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: 280px;
    overflow-y: auto;
  }

  &__n,
  &__empty {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  &__more {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-primary);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
  }
}
</style>
