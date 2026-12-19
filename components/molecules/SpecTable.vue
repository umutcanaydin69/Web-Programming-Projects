<script setup lang="ts">
/** Ürün özellik tablosu (tür, kapak, sayfa sayısı, ISBN...). Masaüstünde 3 sütun. */
interface Props {
  rows: Array<{ label: string; value: string | number }>
  title?: string
}

withDefaults(defineProps<Props>(), { title: undefined })
</script>

<template>
  <section class="spec-table">
    <AppHeading v-if="title" :level="3" size="sm">{{ title }}</AppHeading>
    <dl class="spec-table__list">
      <div v-for="row in rows" :key="row.label" class="spec-table__row">
        <dt>{{ row.label }}</dt>
        <dd>{{ row.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped lang="scss">
.spec-table {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  &__list {
    display: grid;
    gap: 1px;
    margin: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--color-border);

    @include tablet {
      grid-template-columns: repeat(2, 1fr);
    }
    @include desktop {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  &__row {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    background: var(--color-bg);
    font-size: var(--font-size-sm);

    dt {
      color: var(--color-text-muted);
    }
    dd {
      margin: 0;
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-strong);
      text-align: right;
    }
  }
}
</style>
