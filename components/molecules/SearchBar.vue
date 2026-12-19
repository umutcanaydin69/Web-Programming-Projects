<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { SearchSuggestions } from '~/types'

/**
 * Header arama kutusu + öneri açılır listesi.
 * Öneri verisini kendisi çekmez: üst bileşen `query`yi izleyip (debounce ile) `suggestions` verir.
 */
interface Props {
  suggestions?: SearchSuggestions | null
  loading?: boolean
  placeholder?: string
  /** Önerilerin açılması için gereken en az karakter */
  minLength?: number
}

const props = withDefaults(defineProps<Props>(), {
  suggestions: null,
  loading: false,
  placeholder: 'Yazar, kitap adı veya ISBN ara',
  minLength: 2,
})

const emit = defineEmits<{ submit: [query: string] }>()
const query = defineModel<string>({ default: '' })

interface FlatItem {
  key: string
  label: string
  to: RouteLocationRaw
  group: string
  image?: string
  price?: number
}

const focused = ref(false)
const active = ref(-1)
const listId = `search-list-${useId()}`

const items = computed<FlatItem[]>(() => {
  const s = props.suggestions
  if (!s) return []
  return [
    ...s.products.map((p) => ({ key: `p-${p.id}`, label: p.title, to: `/urun/${p.slug}`, group: 'Ürünler', image: p.images[0], price: p.price })),
    ...s.authors.map((a) => ({ key: `a-${a.id}`, label: a.name, to: `/yazar/${a.slug}`, group: 'Yazarlar' })),
    ...s.publishers.map((x) => ({ key: `y-${x.id}`, label: x.name, to: `/yayinevi/${x.slug}`, group: 'Yayınevleri' })),
    ...s.categories.map((c) => ({ key: `c-${c.id}`, label: c.name, to: `/kategori/${c.slug}`, group: 'Kategoriler' })),
  ]
})

const open = computed(() => focused.value && query.value.trim().length >= props.minLength)

watch(query, () => (active.value = -1))

function submit(): void {
  const q = query.value.trim()
  if (q.length < props.minLength) return
  focused.value = false
  emit('submit', q)
}

function move(step: number): void {
  if (!open.value || items.value.length === 0) return
  active.value = (active.value + step + items.value.length) % items.value.length
}

async function onEnter(): Promise<void> {
  const item = items.value[active.value]
  if (open.value && item) {
    focused.value = false
    await navigateTo(item.to)
  } else submit()
}

function onBlur(event: FocusEvent): void {
  // Liste içindeki bir bağlantıya tıklanırken kapanmasın
  const next = event.relatedTarget
  if (next instanceof Node && (event.currentTarget as HTMLElement).contains(next)) return
  focused.value = false
}

function isFirstOfGroup(index: number): boolean {
  return index === 0 || items.value[index - 1]?.group !== items.value[index]?.group
}
</script>

<template>
  <form class="search-bar" role="search" @submit.prevent="submit" @focusout="onBlur">
    <div class="search-bar__box">
      <AppInput
        v-model="query"
        type="search"
        icon="search"
        :placeholder="placeholder"
        aria-label="Sitede ara"
        autocomplete="off"
        role="combobox"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="active >= 0 ? `${listId}-${active}` : undefined"
        @focus="focused = true"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="onEnter"
        @keydown.esc="focused = false"
      />
      <AppButton type="submit" class="search-bar__submit" aria-label="Ara" icon-left="search" />
    </div>

    <div v-if="open" :id="listId" class="search-bar__panel" role="listbox" aria-label="Arama önerileri">
      <p v-if="loading" class="search-bar__status"><AppSpinner size="sm" /> Aranıyor…</p>
      <p v-else-if="suggestions && items.length === 0" class="search-bar__status">"{{ query }}" için öneri bulunamadı.</p>
      <template v-else>
        <template v-for="(item, i) in items" :key="item.key">
          <p v-if="isFirstOfGroup(i)" class="search-bar__group" role="presentation">{{ item.group }}</p>
          <NuxtLink
            :id="`${listId}-${i}`"
            :to="item.to"
            class="search-bar__item"
            :class="{ 'search-bar__item--active': i === active }"
            role="option"
            :aria-selected="i === active"
            @click="focused = false"
          >
            <AppImage v-if="item.image" :src="item.image" alt="" :width="32" :height="48" class="search-bar__thumb" />
            <span class="search-bar__label">{{ item.label }}</span>
            <AppPrice v-if="item.price !== undefined" :value="item.price" size="sm" variant="primary" />
          </NuxtLink>
        </template>
      </template>
      <button v-if="!loading" type="submit" class="search-bar__all">
        "{{ query }}" için tüm sonuçları gör <AppIcon name="chevron-right" :size="14" />
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.search-bar {
  position: relative;
  width: 100%;

  &__box {
    display: flex;
    gap: var(--space-2);
  }

  // Seçici iki sınıflı: AppButton'ın kendi `display: inline-flex` kuralını ezebilmek için
  & &__submit {
    height: var(--input-height);
    width: var(--input-height);
    padding: 0;
    flex-shrink: 0;
    @include desktop {
      display: none;
    }
  }

  &__panel {
    position: absolute;
    top: calc(100% + var(--space-1));
    left: 0;
    right: 0;
    z-index: var(--z-dropdown);
    max-height: 70vh;
    overflow-y: auto;
    padding: var(--space-2) 0;
    border: 1px solid var(--color-border);
    border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    background: var(--color-bg);
    box-shadow: var(--shadow-card);
  }

  &__status {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    color: var(--color-text-muted);
  }

  &__group {
    padding: var(--space-2) var(--space-4) var(--space-1);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  &__item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-4);

    &:hover,
    &--active {
      background: var(--color-primary-soft);
    }
  }

  &__thumb {
    width: 32px;
    flex-shrink: 0;
  }

  &__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-text-strong);
  }

  &__all {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    width: 100%;
    margin-top: var(--space-1);
    padding: var(--space-3) var(--space-4);
    border: 0;
    border-top: 1px solid var(--color-border);
    background: none;
    color: var(--color-primary);
    font-weight: var(--font-weight-semibold);
    text-align: left;
  }
}
</style>
