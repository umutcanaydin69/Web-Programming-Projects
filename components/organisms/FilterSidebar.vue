<script setup lang="ts">
import type { ActiveFilters, FacetOption, ProductFacets } from '~/types'

/**
 * Listeleme sayfasının filtre paneli: kategoriler, yayınevi, yazar, fiyat aralığı ve stok.
 * Seçimler önce taslakta tutulur, "Filtreyi Uygula" ile `apply` olarak yayılır (her tıkta istek atılmaz).
 * Sayfa, gelen değeri URL sorgusuna yazar. Masaüstünde kenar çubuğu, mobilde SideDrawer içinde kullanılır.
 */
interface Props {
  facets: ProductFacets
  filters: ActiveFilters
  /** Kategori bağlantılarında vurgulanacak mevcut kategori */
  activeCategory?: string
  /** Kategori bağlantılarının adresi; verilmezse kategori grubu gizlenir */
  categoryLink?: (slug: string) => string
  /** Sayfanın bağlamı zaten sabitlediği gruplar (yayınevi sayfasında "Yayınevi" gibi) gizlenir */
  hide?: Array<'publishers' | 'authors'>
}

const props = withDefaults(defineProps<Props>(), { activeCategory: undefined, categoryLink: undefined, hide: () => [] })

const emit = defineEmits<{ apply: [filters: ActiveFilters] }>()

const draft = reactive<ActiveFilters>(structuredClone(toRaw(props.filters)))

// Dışarıdan (URL değişince) gelen değerle taslağı eşitle
watch(
  () => props.filters,
  (f) => Object.assign(draft, structuredClone(toRaw(f))),
  { deep: true },
)

const activeCount = computed(
  () =>
    props.filters.publishers.length +
    props.filters.authors.length +
    (props.filters.minPrice !== undefined || props.filters.maxPrice !== undefined ? 1 : 0) +
    (props.filters.inStock ? 1 : 0),
)

const dirty = computed(() => JSON.stringify(draft) !== JSON.stringify(props.filters))

function apply(): void {
  emit('apply', structuredClone(toRaw(draft)))
}

function applyPrice(range: { min?: number; max?: number }): void {
  draft.minPrice = range.min
  draft.maxPrice = range.max
  apply()
}

function clearAll(): void {
  emit('apply', { publishers: [], authors: [], inStock: false })
}

const categoryOpen = ref(true)
const sortedCategories = computed<FacetOption[]>(() => [...props.facets.categories].sort((a, b) => b.count - a.count))
</script>

<template>
  <aside class="filter-sidebar" aria-label="Filtreler">
    <div class="filter-sidebar__head">
      <span class="filter-sidebar__heading">Filtreler</span>
      <button v-if="activeCount" type="button" class="filter-sidebar__clear" @click="clearAll">
        Temizle ({{ activeCount }})
      </button>
    </div>

    <section v-if="categoryLink && facets.categories.length" class="filter-sidebar__group">
      <button
        type="button"
        class="filter-sidebar__group-title"
        :aria-expanded="categoryOpen"
        @click="categoryOpen = !categoryOpen"
      >
        Kategoriler
        <AppIcon :name="categoryOpen ? 'chevron-up' : 'chevron-down'" :size="16" />
      </button>
      <ul v-show="categoryOpen" class="filter-sidebar__cats">
        <li v-for="c in sortedCategories" :key="c.slug">
          <NuxtLink
            :to="categoryLink(c.slug)"
            class="filter-sidebar__cat"
            :class="{ 'filter-sidebar__cat--active': c.slug === activeCategory }"
          >
            {{ c.name }} <span class="filter-sidebar__count">({{ c.count }})</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <FilterGroup v-if="facets.publishers.length && !hide.includes('publishers')" v-model="draft.publishers" title="Yayınevi" :options="facets.publishers" />
    <FilterGroup v-if="facets.authors.length && !hide.includes('authors')" v-model="draft.authors" title="Yazar" :options="facets.authors" />

    <section class="filter-sidebar__group">
      <span class="filter-sidebar__group-title filter-sidebar__group-title--static">Fiyat</span>
      <PriceRangeFilter :bounds="facets.price" :min="filters.minPrice" :max="filters.maxPrice" @apply="applyPrice" />
    </section>

    <section class="filter-sidebar__group">
      <AppCheckbox v-model="draft.inStock">Yalnızca stoktakiler</AppCheckbox>
    </section>

    <div class="filter-sidebar__actions">
      <AppButton variant="outline" block uppercase :disabled="!dirty" @click="apply">Filtreyi Uygula</AppButton>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.filter-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--color-border);
  }

  &__heading {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-text-strong);
  }

  &__clear {
    border: 0;
    background: transparent;
    color: var(--color-primary);
    font-weight: var(--font-weight-medium);
  }

  &__group {
    padding: var(--space-2) 0 var(--space-3);
    border-bottom: 1px solid var(--color-border);
  }

  &__group-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-2) 0;
    border: 0;
    background: transparent;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);

    :deep(svg) {
      color: var(--color-primary);
    }

    &--static {
      display: block;
    }
  }

  &__cats {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 260px;
    overflow-y: auto;
  }

  &__cat {
    display: block;
    padding: var(--space-1) 0;

    &:hover,
    &--active {
      color: var(--color-primary);
    }

    &--active {
      font-weight: var(--font-weight-semibold);
    }
  }

  &__count {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  &__actions {
    padding: var(--space-3) 0;
  }
}
</style>
