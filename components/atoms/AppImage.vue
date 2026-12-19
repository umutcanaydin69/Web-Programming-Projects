<script setup lang="ts">
interface Props {
  src: string
  /** Zorunlu: dekoratif görselde boş string verin */
  alt: string
  width?: number
  height?: number
  /** CSS aspect-ratio, ör. "2 / 3" (kitap kapağı) veya "3 / 1" (banner) */
  ratio?: string
  fit?: 'cover' | 'contain'
  /** Ekranın üstündeki (LCP) görsellerde false verin */
  lazy?: boolean
  rounded?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  width: undefined,
  height: undefined,
  ratio: undefined,
  fit: 'contain',
  lazy: true,
  rounded: false,
})

const FALLBACK = '/images/placeholder.svg'
const failed = ref(false)
const currentSrc = computed(() => (failed.value ? FALLBACK : props.src))
const imgRef = ref<HTMLImageElement | null>(null)

// SSR'da görsel, Vue hidrasyonu bitmeden yüklenmeye çalışır; hata o anda olursa @error kaçırılır.
// Bu yüzden mount anında görselin zaten başarısız olup olmadığını ayrıca kontrol ediyoruz.
onMounted(() => {
  const img = imgRef.value
  if (img && img.complete && img.naturalWidth === 0) failed.value = true
})

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <img
    ref="imgRef"
    class="app-image"
    :class="[`app-image--${fit}`, { 'app-image--rounded': rounded }]"
    :src="currentSrc"
    :alt="alt"
    :width="width"
    :height="height"
    :loading="lazy ? 'lazy' : 'eager'"
    decoding="async"
    :style="ratio ? { aspectRatio: ratio } : undefined"
    @error="failed = true"
  />
</template>

<style scoped lang="scss">
.app-image {
  display: block;
  width: 100%;
  height: auto;
  background: var(--color-bg-soft);

  &--contain {
    object-fit: contain;
  }
  &--cover {
    object-fit: cover;
  }
  &--rounded {
    border-radius: var(--radius-lg);
  }
}
</style>
