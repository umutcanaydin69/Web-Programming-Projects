<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/**
 * Sayfalama. `linkFor` verilirse her sayfa gerçek bir bağlantıdır (SSR/SEO dostu, ?page=3);
 * verilmezse düğme olarak çalışır ve v-model:page ile değişir.
 */
interface Props {
  totalPages: number
  /** Ortadaki sayfanın iki yanında gösterilecek sayfa sayısı */
  siblings?: number
  linkFor?: (page: number) => RouteLocationRaw
}

const props = withDefaults(defineProps<Props>(), { siblings: 1, linkFor: undefined })

const page = defineModel<number>('page', { default: 1 })
const NuxtLink = resolveComponent('NuxtLink')

/** [1, '…', 4, 5, 6, '…', 12] biçiminde sayfa dizisi */
const pages = computed<Array<number | 'gap'>>(() => {
  const total = props.totalPages
  const start = Math.max(2, page.value - props.siblings)
  const end = Math.min(total - 1, page.value + props.siblings)
  const list: Array<number | 'gap'> = [1]
  if (start > 2) list.push('gap')
  for (let p = start; p <= end; p++) list.push(p)
  if (end < total - 1) list.push('gap')
  if (total > 1) list.push(total)
  return list
})

function go(p: number): void {
  if (p >= 1 && p <= props.totalPages) page.value = p
}

const linkProps = (p: number): Record<string, unknown> =>
  props.linkFor ? { to: props.linkFor(p) } : { type: 'button' }
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Sayfalar">
    <component
      :is="linkFor && page > 1 ? NuxtLink : 'button'"
      v-bind="page > 1 ? linkProps(page - 1) : { type: 'button' }"
      class="pagination__btn"
      :disabled="page <= 1 || undefined"
      aria-label="Önceki sayfa"
      @click="go(page - 1)"
    >
      <AppIcon name="chevron-left" :size="16" />
    </component>

    <template v-for="(p, i) in pages" :key="`${i}-${p}`">
      <span v-if="p === 'gap'" class="pagination__gap" aria-hidden="true">…</span>
      <component
        :is="linkFor ? NuxtLink : 'button'"
        v-else
        v-bind="linkProps(p)"
        class="pagination__btn"
        :class="{ 'pagination__btn--active': p === page }"
        :aria-current="p === page ? 'page' : undefined"
        :aria-label="`Sayfa ${p}`"
        @click="go(p)"
      >
        {{ p }}
      </component>
    </template>

    <component
      :is="linkFor && page < totalPages ? NuxtLink : 'button'"
      v-bind="page < totalPages ? linkProps(page + 1) : { type: 'button' }"
      class="pagination__btn"
      :disabled="page >= totalPages || undefined"
      aria-label="Sonraki sayfa"
      @click="go(page + 1)"
    >
      <AppIcon name="chevron-right" :size="16" />
    </component>
  </nav>
</template>

<style scoped lang="scss">
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-6) 0;

  &__btn {
    display: grid;
    place-items: center;
    min-width: 36px;
    height: 36px;
    padding: 0 var(--space-2);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-bg);
    color: var(--color-text);
    font-weight: var(--font-weight-medium);

    &:not(:disabled):hover {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }
    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    &--active {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: #fff;

      &:not(:disabled):hover {
        color: #fff;
      }
    }
  }

  &__gap {
    padding: 0 var(--space-1);
    color: var(--color-text-muted);
  }
}
</style>
