<script setup lang="ts">
/** Ürün kartının yüklenme iskeleti (ızgara ve kaydırıcıda ortak). */
</script>

<template>
  <div class="product-card-skeleton">
    <AppSkeleton width="72%" height="auto" radius="var(--radius-sm)" style="aspect-ratio: 2 / 3" />
    <AppSkeleton variant="text" :lines="5" />
    <AppSkeleton height="var(--button-height)" />
  </div>
</template>

<style scoped lang="scss">
.product-card-skeleton {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  height: 100%;
  padding: var(--space-4);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}
</style>
