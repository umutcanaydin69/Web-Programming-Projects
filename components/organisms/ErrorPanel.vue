<script setup lang="ts">
/** 404 ve genel hata ekranı: solda başlık + açıklama + düğmeler, sağda büyük kod ve çizim. */
interface Props {
  code: number
  title: string
  description: string
}

defineProps<Props>()
</script>

<template>
  <section class="error-panel">
    <div class="error-panel__text">
      <AppHeading :level="1" size="xl">{{ title }}</AppHeading>
      <p class="error-panel__desc">{{ description }}</p>
      <div class="error-panel__actions">
        <AppButton to="/" size="lg" icon-left="home" uppercase>Ana sayfaya dön</AppButton>
        <slot name="actions" />
      </div>
    </div>

    <div class="error-panel__art" aria-hidden="true">
      <span class="error-panel__code">{{ code }}</span>
      <!-- Kendi çizimimiz: devrilmiş kitap yığını ve boş sayfalı açık kitap -->
      <svg viewBox="0 0 360 170" fill="none" stroke="#b9b9b9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 160h340" />
        <path d="M120 60c22-14 44-14 60 0 16-14 38-14 60 0v78c-22-12-44-12-60 2-16-14-38-14-60-2z" fill="#f9f9f9" />
        <path d="M180 60v80" />
        <path d="M134 78c10-4 20-4 30 0M134 94c10-4 20-4 30 0M196 78c10-4 20-4 30 0" />
        <path d="M204 112c5-8 14-8 19 0" />
        <rect x="24" y="138" width="80" height="22" rx="3" fill="#ececec" />
        <rect x="34" y="116" width="66" height="22" rx="3" fill="#f9f9f9" />
        <path d="M40 138v22M48 116v22" />
        <path d="m270 154 44-74 22 13-40 67z" fill="#ececec" />
        <path d="m281 135 22 13" />
        <path d="M180 34V20M150 40l-8-12M210 40l8-12" />
      </svg>
    </div>
  </section>
</template>

<style scoped lang="scss">
.error-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: var(--space-8);
  padding: var(--space-10) 0;

  @include tablet {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    min-height: 420px;
  }

  &__text {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }

  &__desc {
    max-width: 440px;
    font-size: var(--font-size-md);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__art {
    display: flex;
    flex-direction: column;
    align-items: center;

    svg {
      width: 100%;
      max-width: 360px;
    }
  }

  &__code {
    font-size: clamp(96px, 18vw, 190px);
    font-weight: var(--font-weight-bold);
    line-height: 1;
    color: var(--color-primary);
  }
}
</style>
