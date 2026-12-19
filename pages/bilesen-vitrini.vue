<script setup lang="ts">
// İç içe rota: /bilesen-vitrini (atomlar), /molekuller ve /organizmalar alt sayfaları bu sayfanın <NuxtPage> alanında açılır.
const sections = [
  { to: '/bilesen-vitrini', label: 'Atomlar', count: 18 },
  { to: '/bilesen-vitrini/molekuller', label: 'Moleküller', count: 22 },
  { to: '/bilesen-vitrini/organizmalar', label: 'Organizmalar', count: 19 },
]
</script>

<template>
  <div class="showcase-layout">
    <header class="showcase-layout__header">
      <AppHeading :level="1" variant="section">Bileşen Vitrini</AppHeading>
      <nav class="showcase-layout__nav" aria-label="Bileşen katmanları">
        <NuxtLink
          v-for="s in sections"
          :key="s.to"
          :to="s.to"
          class="showcase-layout__link"
          exact-active-class="showcase-layout__link--active"
        >
          {{ s.label }} <AppBadge variant="neutral" size="sm">{{ s.count }}</AppBadge>
        </NuxtLink>
      </nav>
    </header>
    <NuxtPage />
  </div>
</template>

<style scoped lang="scss">
.showcase-layout {
  padding-top: var(--space-8);

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
  }

  &__nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    height: 38px;
    padding: 0 var(--space-4);
    border: 1px solid var(--color-primary);
    border-radius: 19px;
    color: var(--color-primary);
    font-weight: var(--font-weight-semibold);

    &--active {
      background: var(--color-primary);
      color: #fff;
    }
  }
}
</style>
