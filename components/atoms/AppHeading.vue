<script setup lang="ts">
interface Props {
  /** Anlamsal seviye (h1–h4); görünür boyut size ile ayrıca seçilebilir */
  level?: 1 | 2 | 3 | 4
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** section: ana sayfa bölüm başlıkları gibi altında kırmızı vurgu çizgisi */
  variant?: 'default' | 'section'
  align?: 'left' | 'center'
  uppercase?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  level: 2,
  size: undefined,
  variant: 'default',
  align: 'left',
  uppercase: false,
})

const DEFAULT_SIZE = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm' } as const
const tag = computed(() => `h${props.level}`)
const visualSize = computed(() => props.size ?? DEFAULT_SIZE[props.level])
</script>

<template>
  <component
    :is="tag"
    class="app-heading"
    :class="[
      `app-heading--${visualSize}`,
      `app-heading--${variant}`,
      `app-heading--${align}`,
      { 'app-heading--upper': uppercase },
    ]"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss">
.app-heading {
  color: var(--color-text-strong);
  font-weight: var(--font-weight-bold);
  line-height: 1.25;

  &--sm {
    font-size: var(--font-size-md);
  }
  &--md {
    font-size: var(--font-size-lg);
  }
  &--lg {
    font-size: var(--font-size-xl);
    @include desktop {
      font-size: var(--font-size-2xl);
    }
  }
  &--xl {
    font-size: var(--font-size-2xl);
    @include desktop {
      font-size: var(--font-size-3xl);
    }
  }

  &--center {
    text-align: center;
  }
  &--upper {
    text-transform: uppercase;
  }

  &--section {
    position: relative;
    padding-bottom: var(--space-3);
    margin-bottom: var(--space-4);

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 48px;
      height: 3px;
      border-radius: 2px;
      background: var(--color-primary);
    }
  }

  &--section.app-heading--center::after {
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
