<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** Ödeme adımları (Adres → Kargo → Ödeme). Tamamlanan adımlar bağlantıdır, ileri adımlara atlanamaz. */
interface Step {
  label: string
  to?: RouteLocationRaw
}

interface Props {
  steps: Step[]
  /** 0 tabanlı mevcut adım */
  current: number
}

defineProps<Props>()

const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <nav class="steps" aria-label="Ödeme adımları">
    <ol class="steps__list">
      <li
        v-for="(step, i) in steps"
        :key="step.label"
        class="steps__item"
        :class="{ 'steps__item--done': i < current, 'steps__item--current': i === current }"
      >
        <component
          :is="i < current && step.to ? NuxtLink : 'span'"
          :to="i < current ? step.to : undefined"
          class="steps__link"
          :aria-current="i === current ? 'step' : undefined"
        >
          <span class="steps__circle">
            <AppIcon v-if="i < current" name="check" :size="14" :stroke-width="3" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span class="steps__label">{{ step.label }}</span>
          <span v-if="i < current" class="visually-hidden">(tamamlandı)</span>
        </component>
      </li>
    </ol>
  </nav>
</template>

<style scoped lang="scss">
.steps {
  &__list {
    display: flex;
    counter-reset: step;
  }

  &__item {
    position: relative;
    flex: 1;
    display: flex;
    justify-content: center;

    // adımları birleştiren çizgi
    &:not(:first-child)::before {
      content: '';
      position: absolute;
      top: 15px;
      right: 50%;
      width: 100%;
      height: 2px;
      background: var(--color-border-strong);
      z-index: 0;
    }

    &--done:not(:first-child)::before,
    &--current:not(:first-child)::before {
      background: var(--color-primary);
    }
  }

  &__link {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  &__circle {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 2px solid var(--color-border-strong);
    border-radius: 50%;
    background: var(--color-bg);
    font-weight: var(--font-weight-bold);
  }

  &__item--done &__circle {
    border-color: var(--color-primary);
    background: var(--color-primary);
    color: #fff;
  }

  &__item--current &__circle {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  &__item--current &__link,
  &__item--done &__link {
    color: var(--color-text-strong);
    font-weight: var(--font-weight-semibold);
  }

  a.steps__link:hover &__label {
    color: var(--color-primary);
  }
}
</style>
