<script setup lang="ts">
import type { ShowcaseTab } from '~/types'

/**
 * Ana sayfanın sekmeli ürün vitrini (çok satanlar / yeni çıkanlar / indirimdekiler).
 * Tüm sekmelerin verisi SSR ile tek istekte gelir; sekme değişimi yeni istek atmaz.
 */
interface Props {
  tabs: ShowcaseTab[]
  title?: string
}

const props = withDefaults(defineProps<Props>(), { title: 'Öne Çıkanlar' })

const active = ref(props.tabs[0]?.key ?? '')
const current = computed(() => props.tabs.find((t) => t.key === active.value))
const idPrefix = 'home-showcase'
</script>

<template>
  <section class="showcase">
    <div class="showcase__head">
      <AppHeading :level="2" variant="section">{{ title }}</AppHeading>
      <TabSwitcher v-model="active" :tabs="tabs" :id-prefix="idPrefix" label="Ürün vitrini" />
    </div>
    <div
      v-if="current"
      :id="`${idPrefix}-panel-${current.key}`"
      :key="current.key"
      role="tabpanel"
      :aria-labelledby="`${idPrefix}-tab-${current.key}`"
      class="showcase__panel"
    >
      <ProductCarousel v-if="current.products.length" :products="current.products" :label="current.label" />
      <EmptyState v-else title="Bu vitrinde şu an ürün yok" icon="book" />
      <div class="showcase__more">
        <AppButton :to="current.to" variant="outline" icon-right="chevron-right">
          Tüm {{ current.label }}
        </AppButton>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.showcase {
  &__head {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-bottom: var(--space-4);

    @include tablet {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
  }

  &__more {
    display: flex;
    justify-content: center;
    margin-top: var(--space-4);
  }
}
</style>
