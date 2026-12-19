<script setup lang="ts">
import type { InfoSection } from '~/types'

/**
 * Bilgi sayfalarının ortak iskeleti: breadcrumb, yan menü, başlık ve bölümler.
 * Metin sayfaları `sections` verir; SSS, iletişim ve mağazalar kendi içeriğini slot ile ekler.
 */
interface Props {
  title: string
  intro?: string
  sections?: InfoSection[]
  /** Bölümlere giden "Bu sayfada" listesi */
  showToc?: boolean
}

withDefaults(defineProps<Props>(), { intro: undefined, sections: () => [], showToc: false })

const links = [
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/yardim', label: 'Yardım ve SSS' },
  { to: '/iletisim', label: 'İletişim' },
  { to: '/magazalarimiz', label: 'Mağazalarımız' },
  { to: '/iade-degisim', label: 'İade ve Değişim' },
  { to: '/gizlilik-politikasi', label: 'Gizlilik Politikası' },
  { to: '/kullanim-kosullari', label: 'Kullanım Koşulları' },
]

// Mobilde yatay şerit: etkin sayfanın bağlantısı görünür alana kaysın (sayfa dikeyde kaymaz)
const navRef = ref<HTMLElement | null>(null)
onMounted(() => {
  const nav = navRef.value
  const active = nav?.querySelector<HTMLElement>('[aria-current="page"]')
  if (nav && active) nav.scrollLeft += active.getBoundingClientRect().left - nav.getBoundingClientRect().left - 16
})
</script>

<template>
  <div class="info-page">
    <Breadcrumb :items="[{ label: title }]" />
    <div class="info-page__layout">
      <nav ref="navRef" class="info-page__nav" aria-label="Bilgi sayfaları">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="info-page__link" active-class="info-page__link--active">
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="info-page__content">
        <AppHeading :level="1" size="lg" variant="section">{{ title }}</AppHeading>
        <p v-if="intro" class="info-page__intro">{{ intro }}</p>

        <nav v-if="showToc" class="info-page__toc" aria-label="Bu sayfada">
          <ol>
            <li v-for="section in sections" :key="section.id"><a :href="`#${section.id}`">{{ section.title }}</a></li>
          </ol>
        </nav>

        <section v-for="section in sections" :id="section.id" :key="section.id" class="info-page__section">
          <AppHeading :level="2" size="md">{{ section.title }}</AppHeading>
          <p v-for="(text, i) in section.paragraphs" :key="i">{{ text }}</p>
          <ul v-if="section.items" class="info-page__items">
            <li v-for="(item, i) in section.items" :key="i">{{ item }}</li>
          </ul>
        </section>

        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.info-page {
  padding: var(--space-4) 0 var(--space-10);

  &__layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-5);

    @include desktop {
      grid-template-columns: 240px minmax(0, 1fr);
      gap: var(--space-10);
      align-items: start;
    }
  }

  // Mobil/tablette yatay kaydırılan şerit, masaüstünde yan menü
  &__nav {
    display: flex;
    gap: var(--space-2);
    padding: 2px;
    overflow-x: auto;

    @include desktop {
      flex-direction: column;
      gap: 0;
      padding: 0;
      overflow: hidden;
      border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-md);
    }
  }

  &__link {
    flex-shrink: 0;
    padding: var(--space-2) var(--space-4);
    border: 1px solid var(--color-border-strong);
    border-radius: 19px;
    font-weight: var(--font-weight-medium);

    &:hover {
      color: var(--color-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }

    &--active {
      border-color: var(--color-primary);
      background: var(--color-primary-soft);
      color: var(--color-primary);
    }

    @include desktop {
      padding: var(--space-3) var(--space-4);
      border-width: 0 0 1px;
      border-radius: 0;
      border-color: var(--color-border);

      &:last-child {
        border-bottom: 0;
      }
    }
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    font-size: var(--font-size-md);
    line-height: 1.7;
  }

  &__toc {
    padding: var(--space-4) var(--space-5);
    border-radius: var(--radius-md);
    background: var(--color-bg-soft);

    ol {
      margin: 0;
      padding-left: var(--space-5);
    }

    a:hover {
      color: var(--color-primary);
    }
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    // Yapışkan header, bağlantıyla gidilen başlığı örtmesin
    scroll-margin-top: 140px;
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding-left: var(--space-5);
    list-style: disc;

    li::marker {
      color: var(--color-primary);
    }
  }
}
</style>
