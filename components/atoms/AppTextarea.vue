<script setup lang="ts">
interface Props {
  placeholder?: string
  rows?: number
  maxlength?: number
  /** maxlength verildiğinde "12 / 500" sayacını gösterir */
  showCount?: boolean
  invalid?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  placeholder: undefined,
  rows: 4,
  maxlength: undefined,
  showCount: false,
  invalid: false,
  disabled: false,
})

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="app-textarea" :class="{ 'app-textarea--invalid': invalid }">
    <textarea
      v-model="model"
      class="app-textarea__field"
      :placeholder="placeholder"
      :rows="rows"
      :maxlength="maxlength"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
    />
    <span v-if="showCount && maxlength" class="app-textarea__count" aria-live="polite">
      {{ model.length }} / {{ maxlength }}
    </span>
  </div>
</template>

<style scoped lang="scss">
.app-textarea {
  position: relative;

  &__field {
    display: block;
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-bg);
    color: var(--color-text-strong);
    line-height: 1.5;
    resize: vertical;
    outline: none;

    &:focus {
      border-color: var(--color-primary);
    }
    &::placeholder {
      color: var(--color-text-muted);
    }
  }

  &--invalid &__field {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  &__count {
    display: block;
    margin-top: var(--space-1);
    text-align: right;
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }
}
</style>
