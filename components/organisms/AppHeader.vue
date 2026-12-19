<script setup lang="ts">
import type { ApiResponse, CategoryNode, SearchSuggestions } from '~/types'

/**
 * Site üst bölümü.
 * Masaüstü: logo · kategoriler düğmesi (mega menü) · arama · favoriler/hesap/sepet + BÜYÜK HARF kategori satırı.
 * Mobil: hamburger · logo · hesap/sepet, altında tam genişlik arama.
 * Kaydırınca yapışkan kalır ve alt menü satırı gizlenir.
 */
interface Props {
  /** Adım 7'de cart/favorites store'larından okunacak */
  cartCount?: number
  favoriteCount?: number
}

withDefaults(defineProps<Props>(), { cartCount: 0, favoriteCount: 0 })

const ui = useUiStore()
const route = useRoute()
const { apiBase } = useRuntimeConfig().public

// Kategori ağacı hem mega menüde hem mobil menüde kullanılır; aynı anahtar sayesinde tek istek atılır
const { data: categoryRes } = await useFetch<ApiResponse<CategoryNode[]>>('/categories', {
  baseURL: apiBase,
  key: 'category-tree',
})
const categories = computed(() => categoryRes.value?.data ?? [])

// --- Arama önerileri (300 ms gecikmeli istek) ---
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const suggestions = ref<SearchSuggestions | null>(null)
const searching = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let requestNo = 0

watch(query, (q) => {
  clearTimeout(timer)
  const term = q.trim()
  if (term.length < 2) {
    suggestions.value = null
    return
  }
  timer = setTimeout(async () => {
    const no = ++requestNo
    searching.value = true
    try {
      const res = await $fetch<ApiResponse<SearchSuggestions>>('/search/suggestions', {
        baseURL: apiBase,
        query: { q: term },
      })
      // Yavaş gelen eski yanıt yeni aramanın üstüne yazmasın
      if (no === requestNo) suggestions.value = res.data
    } catch {
      if (no === requestNo) suggestions.value = null
    } finally {
      if (no === requestNo) searching.value = false
    }
  }, 300)
})

function onSearch(q: string): void {
  const term = q.trim()
  if (term) navigateTo({ path: '/arama', query: { q: term } })
}

// --- Yapışkan header ---
const scrolled = ref(false)
function onScroll(): void {
  scrolled.value = window.scrollY > 120
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  clearTimeout(timer)
})

// Sayfa değişince açık menüler kapansın
watch(() => route.fullPath, () => ui.closeOverlays())

const megaMenuId = 'mega-menu'
const headerRef = ref<HTMLElement | null>(null)
// Mega menü dışına tıklanınca kapanır
function onDocumentClick(event: MouseEvent): void {
  if (ui.megaMenuOpen && headerRef.value && !headerRef.value.contains(event.target as Node)) ui.toggleMegaMenu(false)
}
onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))

const navCategories = computed(() => categories.value.slice(0, 9))
</script>

<template>
  <header ref="headerRef" class="app-header" :class="{ 'app-header--scrolled': scrolled }">
    <div class="container app-header__top">
      <button type="button" class="app-header__burger" aria-label="Menüyü aç" @click="ui.openMobileMenu()">
        <AppIcon name="menu" :size="26" />
      </button>

      <AppLogo class="app-header__logo" />

      <button
        type="button"
        class="app-header__cat-btn"
        :class="{ 'app-header__cat-btn--open': ui.megaMenuOpen }"
        :aria-expanded="ui.megaMenuOpen"
        :aria-controls="megaMenuId"
        aria-label="Kategoriler"
        @click="ui.toggleMegaMenu()"
      >
        <AppIcon name="grid" :size="22" />
        <AppIcon :name="ui.megaMenuOpen ? 'chevron-up' : 'chevron-down'" :size="14" />
      </button>

      <SearchBar
        v-model="query"
        class="app-header__search"
        :suggestions="suggestions"
        :loading="searching"
        @submit="onSearch"
      />

      <nav class="app-header__actions" aria-label="Kullanıcı menüsü">
        <NuxtLink to="/hesabim/favorilerim" class="app-header__action app-header__action--desktop" aria-label="Favorilerim">
          <AppIcon name="heart" :size="24" />
          <AppBadge
            v-if="favoriteCount"
            class="app-header__badge"
            :count="favoriteCount"
            :label="`${favoriteCount} favori ürün`"
          />
        </NuxtLink>
        <NuxtLink to="/hesabim" class="app-header__action" aria-label="Hesabım">
          <AppIcon name="user" :size="24" />
        </NuxtLink>
        <button type="button" class="app-header__action" aria-label="Sepetim" @click="ui.openMiniCart()">
          <AppIcon name="cart" :size="24" />
          <AppBadge v-if="cartCount" class="app-header__badge" :count="cartCount" :label="`Sepette ${cartCount} ürün`" />
        </button>
      </nav>
    </div>

    <nav class="app-header__nav" aria-label="Kategoriler">
      <ul class="container app-header__nav-list">
        <li v-for="c in navCategories" :key="c.id">
          <NuxtLink :to="`/kategori/${c.slug}`" class="app-header__nav-link" active-class="app-header__nav-link--active">
            {{ c.name }}
          </NuxtLink>
        </li>
        <li class="app-header__nav-ribbon">
          <NuxtLink to="/cok-satanlar" class="app-header__ribbon-link">Çok Satanlar</NuxtLink>
        </li>
      </ul>
    </nav>

    <MegaMenu v-if="ui.megaMenuOpen" :id="megaMenuId" :categories="categories" @close="ui.toggleMegaMenu(false)" />
    <MobileMenu :categories="categories" />
  </header>
</template>

<style scoped lang="scss">
.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  background: var(--color-bg);
  box-shadow: 0 1px 0 var(--color-border);

  &__top {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      'burger logo actions'
      'search search search';
    align-items: center;
    gap: var(--space-2) var(--space-3);
    padding-top: var(--space-2);
    padding-bottom: var(--space-2);

    @include desktop {
      grid-template-columns: auto auto 1fr auto;
      grid-template-areas: 'logo cat search actions';
      gap: var(--space-5);
      padding-top: var(--space-3);
      padding-bottom: var(--space-3);
    }
  }

  &__burger {
    grid-area: burger;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--color-primary);

    @include desktop {
      display: none;
    }
  }

  &__logo {
    grid-area: logo;
    justify-self: center;

    @include desktop {
      justify-self: start;
    }
  }

  &__cat-btn {
    grid-area: cat;
    display: none;
    align-items: center;
    gap: var(--space-1);
    height: var(--header-btn-size);
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-md);
    background: var(--color-bg);
    box-shadow: var(--shadow-header-btn);
    color: var(--color-primary);

    &--open {
      background: var(--color-primary);
      color: #fff;
    }

    @include desktop {
      display: inline-flex;
    }
  }

  &__search {
    grid-area: search;
    min-width: 0;
  }

  &__actions {
    grid-area: actions;
    display: flex;
    gap: var(--space-1);

    @include desktop {
      gap: var(--space-3);
    }
  }

  &__action {
    position: relative;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--color-primary);

    @include desktop {
      width: var(--header-btn-size);
      height: var(--header-btn-size);
      background: var(--color-bg);
      box-shadow: var(--shadow-header-btn);
    }

    &--desktop {
      display: none;

      @include desktop {
        display: grid;
      }
    }
  }

  &__badge {
    position: absolute;
    top: -4px;
    right: -4px;
  }

  // --- Alt kategori satırı (yalnızca masaüstü) ---
  &__nav {
    display: none;

    @include desktop {
      display: block;
    }
  }

  &--scrolled &__nav {
    display: none;
  }

  &__nav-list {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
  }

  &__nav-list > li:not(:last-child):not(:nth-last-child(2))::after {
    content: '';
    align-self: center;
    width: 1px;
    height: 14px;
    background: var(--color-primary);
    opacity: 0.4;
  }

  &__nav-list > li {
    display: flex;
    gap: var(--space-3);
  }

  &__nav-link {
    display: flex;
    align-items: center;
    padding: var(--space-2) 0 var(--space-3);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-transform: uppercase;
    color: var(--color-text-dark);
    white-space: nowrap;

    &:hover,
    &--active {
      color: var(--color-primary);
    }
  }

  &__ribbon-link {
    display: flex;
    align-items: center;
    height: 100%;
    padding: var(--space-2) var(--space-4) var(--space-4);
    background: var(--color-primary);
    color: #fff;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    // Alt kenarı bayrak (kurdele) biçimli
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  }
}
</style>
