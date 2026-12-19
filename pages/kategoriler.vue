<script setup lang="ts">
// SSR: kategori ağacı header ile aynı anahtarla ('category-tree') çekildiği için ikinci istek atılmaz
const catalog = useCatalogStore()
const { error, refresh } = await useAsyncData('category-tree', () => catalog.ensureCategories())

useSeoMeta({
  title: 'Tüm Kategoriler | BKM Kitap Klon',
  description: 'Kitap, kırtasiye ve hobi kategorilerinin tamamı.',
  ogTitle: 'Tüm Kategoriler',
  ogDescription: 'Kitap, kırtasiye ve hobi kategorilerinin tamamı.',
})
</script>

<template>
  <div class="categories-page">
    <Breadcrumb :items="[{ label: 'Tüm Kategoriler' }]" />
    <AppHeading :level="1" size="lg">Tüm Kategoriler</AppHeading>

    <EmptyState
      v-if="!catalog.categories.length"
      icon="alert"
      title="Kategoriler yüklenemedi"
      :description="getApiErrorMessage(error)"
      action-label="Tekrar Dene"
      @action="refresh()"
    />
    <ul v-else class="categories-page__list">
      <li v-for="root in catalog.categories" :key="root.id" class="categories-page__group">
        <CategoryTile :category="root" />
        <ul v-if="root.children.length" class="categories-page__children">
          <li v-for="child in root.children" :key="child.id">
            <AppLink :to="`/kategori/${child.slug}`">
              {{ child.name }} <span class="categories-page__count">({{ child.productCount }})</span>
            </AppLink>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.categories-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4) 0 var(--space-10);

  &__list,
  &__children {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);

    @include tablet {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    @include desktop {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-6);
    }
  }

  &__group {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__children {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: 0 var(--space-2);
  }

  &__count {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
}
</style>
