<script setup lang="ts">
import { ICONS, type IconName } from '~/utils/icons'

interface Props {
  name: IconName
  size?: number | string
  /** İçi dolu çizim (kalp, yıldız) */
  filled?: boolean
  strokeWidth?: number
  /** Verilirse ikon ekran okuyucuya okunur; verilmezse dekoratif sayılır */
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 20,
  filled: false,
  strokeWidth: 2,
  label: undefined,
})

// ICONS yalnızca bu dosyadaki sabit, güvenilir SVG parçalarını içerir; kullanıcı girdisi v-html'e girmez.
const markup = computed(() => ICONS[props.name])
</script>

<template>
  <svg
    class="app-icon"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
    v-html="markup"
  />
</template>

<style scoped lang="scss">
.app-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>
