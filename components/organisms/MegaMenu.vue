<script setup lang="ts">
import type { CategoryNode } from '~/types'

/**
 * Header'daki "kategoriler" ızgara düğmesiyle açılan panel (masaüstü).
 * Solda ana kategoriler; üzerine gelinen/odaklanılan kategorinin alt kategorileri sağda listelenir.
 */
interface Props {
  categories: CategoryNode[]
  /** Panelin id'si: açan düğmenin aria-controls değeri */
  id: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ close: [] }>()

const activeSlug = ref(props.categories[0]?.slug ?? '')
const active = computed(() => props.categories.find((c) => c.slug === activeSlug.value))

const quickLinks = [
  { to: '/kategoriler', label: 'Tüm Kategoriler', icon: 'grid' },
  { to: '/yayinevleri', label: 'Yayınevi Listesi', icon: 'store' },
  { to: '/yazarlar', label: 'Yazar Listesi', icon: 'book' },
] as const
</script>

<template>
  <div :id="id" class="mega-menu" @keydown.esc="emit('close')">
    <div class="container mega-menu__inner">
      <ul class="mega-menu__list">
        <li v-for="c in categories" :key="c.id">
          <NuxtLink
            :to="`/kategori/${c.slug}`"
            class="mega-menu__item"
            :class="{ 'mega-menu__item--active': c.slug === activeSlug }"
            @mouseenter="activeSlug = c.slug"
            @focus="activeSlug = c.slug"
            @click="emit('close')"
          >
            {{ c.name }}
            <AppIcon v-if="c.children.length" name="chevron-right" :size="14" />
          </NuxtLink>
        </li>
      </ul>

      <div v-if="active" class="mega-menu__panel">
        <div class="mega-menu__panel-head">
          <NuxtLink :to="`/kategori/${active.slug}`" class="mega-menu__panel-title" @click="emit('close')">
            {{ active.name }}
          </NuxtLink>
          <span class="mega-menu__count">{{ active.productCount }} ürün</span>
        </div>
        <ul v-if="active.children.length" class="mega-menu__children">
          <li v-for="child in active.children" :key="child.id">
            <NuxtLink :to="`/kategori/${child.slug}`" class="mega-menu__child" @click="emit('close')">
              {{ child.name }}
            </NuxtLink>
          </li>
        </ul>
        <p v-else class="mega-menu__desc">{{ active.description }}</p>
      </div>

      <ul class="mega-menu__quick">
        <li v-for="link in quickLinks" :key="link.to">
          <NuxtLink :to="link.to" class="mega-menu__quick-link" @click="emit('close')">
            <AppIcon :name="link.icon" :size="18" />
            {{ link.label }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mega-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: var(--z-dropdown);
  background: var(--color-bg);
  border-top: 1px solid var(--color-border);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  box-shadow: 0 12px 24px rgb(0 0 0 / 12%);

  &__inner {
    display: grid;
    grid-template-columns: 240px 1fr 200px;
    gap: var(--space-6);
    padding-top: var(--space-4);
    padding-bottom: var(--space-6);
  }

  &__list {
    border-right: 1px solid var(--color-border);
    padding-right: var(--space-2);
  }

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-dark);

    &--active,
    &:focus-visible {
      background: var(--color-primary-soft);
      color: var(--color-primary);
    }
  }

  &__panel-head {
    display: flex;
    align-items: baseline;
    gap: var(--space-3);
    margin-bottom: var(--space-3);
  }

  &__panel-title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
  }

  &__count {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  &__children {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-1) var(--space-4);
  }

  &__child {
    display: block;
    padding: var(--space-1) 0;

    &:hover {
      color: var(--color-primary);
    }
  }

  &__desc {
    color: var(--color-text-muted);
  }

  &__quick {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-left: var(--space-4);
    border-left: 1px solid var(--color-border);
  }

  &__quick-link {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-md);
    color: var(--color-primary);
    font-weight: var(--font-weight-medium);

    &:hover {
      background: var(--color-primary);
      color: #fff;
    }
  }
}
</style>
