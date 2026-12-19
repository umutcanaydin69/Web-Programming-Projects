<script setup lang="ts">
/** Form gönderim hatası (ör. "E-posta adresi veya şifre hatalı"). Belirince ekran okuyucu okur. */
interface Props {
  message?: string
}

withDefaults(defineProps<Props>(), { message: '' })
</script>

<template>
  <div role="alert">
    <p v-if="message" class="form-alert"><AppIcon name="alert" :size="18" /> {{ message }}</p>
  </div>
</template>

<style scoped lang="scss">
.form-alert {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background: var(--color-primary-soft);
  color: var(--color-primary-dark);
}
</style>
