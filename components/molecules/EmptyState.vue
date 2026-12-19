<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '~/utils/icons'

/** Boş sepet, sonuçsuz arama, boş favoriler gibi durumlar. */
interface Props {
  title: string
  description?: string
  icon?: IconName
  actionLabel?: string
  actionTo?: RouteLocationRaw
}

withDefaults(defineProps<Props>(), {
  description: undefined,
  icon: 'info',
  actionLabel: undefined,
  actionTo: undefined,
})

defineEmits<{ action: [] }>()
</script>

<template>
  <div class="empty-state">
    <span class="empty-state__icon"><AppIcon :name="icon" :size="36" /></span>
    <AppHeading :level="2" size="md" align="center">{{ title }}</AppHeading>
    <p v-if="description" class="empty-state__desc">{{ description }}</p>
    <slot>
      <AppButton v-if="actionLabel" :to="actionTo" uppercase @click="$emit('action')">{{ actionLabel }}</AppButton>
    </slot>
  </div>
</template>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-10) var(--space-4);
  text-align: center;

  &__icon {
    display: grid;
    place-items: center;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__desc {
    max-width: 380px;
    color: var(--color-text-muted);
  }
}
</style>
