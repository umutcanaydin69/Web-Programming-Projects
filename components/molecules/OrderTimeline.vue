<script setup lang="ts">
import type { OrderStatusEntry } from '~/types'

/** Siparişin durum geçmişi (eskiden yeniye). */
interface Props {
  entries: OrderStatusEntry[]
}

defineProps<Props>()
</script>

<template>
  <ol class="order-timeline">
    <li v-for="(entry, i) in entries" :key="`${entry.status}-${entry.at}`" class="order-timeline__item" :aria-current="i === entries.length - 1 ? 'step' : undefined">
      <span class="order-timeline__dot" aria-hidden="true"><AppIcon :name="entry.status === 'cancelled' ? 'close' : 'check'" :size="12" :stroke-width="3" /></span>
      <strong>{{ ORDER_STATUSES[entry.status].label }}</strong>
      <time :datetime="entry.at">{{ formatDateTime(entry.at) }}</time>
    </li>
  </ol>
</template>

<style scoped lang="scss">
.order-timeline {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;

  &__item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);

    time {
      font-size: var(--font-size-sm);
    }
  }

  &__dot {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--color-text-dark);
    color: #fff;
  }
}
</style>
