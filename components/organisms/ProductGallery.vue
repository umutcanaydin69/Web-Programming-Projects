<script setup lang="ts">
/** Ürün detay görsel galerisi: büyük görsel + küçük resimler. Ok tuşlarıyla da gezilir. */
interface Props {
  images: string[]
  title: string
}

const props = defineProps<Props>()

const current = ref(0)
const list = computed(() => (props.images.length ? props.images : ['/images/placeholder.svg']))
const main = computed(() => list.value[current.value] ?? list.value[0] ?? '')

watch(
  () => props.images,
  () => {
    current.value = 0
  },
)

function onKey(event: KeyboardEvent): void {
  const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!delta) return
  event.preventDefault()
  current.value = (current.value + delta + list.value.length) % list.value.length
}
</script>

<template>
  <div class="product-gallery">
    <div class="product-gallery__main">
      <AppImage :src="main" :alt="`${title} kapak görseli ${current + 1}`" ratio="2 / 3" :lazy="false" />
    </div>
    <div
      v-if="list.length > 1"
      class="product-gallery__thumbs"
      role="tablist"
      aria-label="Ürün görselleri"
      @keydown="onKey"
    >
      <button
        v-for="(src, i) in list"
        :key="src"
        type="button"
        role="tab"
        class="product-gallery__thumb"
        :class="{ 'product-gallery__thumb--active': i === current }"
        :aria-selected="i === current"
        :tabindex="i === current ? 0 : -1"
        :aria-label="`${i + 1}. görsel`"
        @click="current = i"
      >
        <AppImage :src="src" alt="" ratio="2 / 3" />
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.product-gallery {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  &__main {
    padding: var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--color-bg-soft);

    :deep(img) {
      max-width: 320px;
      margin: 0 auto;
    }
  }

  &__thumbs {
    display: flex;
    justify-content: center;
    gap: var(--space-2);
  }

  &__thumb {
    width: 64px;
    padding: var(--space-1);
    border: 2px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-bg);

    &--active {
      border-color: var(--color-primary);
    }
  }
}
</style>
