<script setup lang="ts">
import type { IconName } from '~/utils/icons'

// SSG: nuxt.config.ts > routeRules
useSeoMeta({
  title: 'İletişim | BKM Kitap Klon',
  description: 'İletişim formu ve örnek müşteri hizmetleri bilgileri.',
  ogTitle: 'İletişim',
  ogDescription: 'İletişim formu ve örnek müşteri hizmetleri bilgileri.',
})

// Kurmaca bilgiler (footer ile aynı)
const channels: Array<{ icon: IconName; label: string; value: string }> = [
  { icon: 'mail', label: 'E-posta', value: 'destek@bkmkitapklon.example' },
  { icon: 'phone', label: 'Müşteri hizmetleri', value: '0 (850) 000 00 00' },
  { icon: 'info', label: 'Çalışma saatleri', value: 'Hafta içi 09:00–18:00' },
]
</script>

<template>
  <InfoPage title="İletişim" intro="Sorunuzu formdan iletebilirsiniz. Yıldızlı alanlar zorunludur.">
    <dl class="contact-channels">
      <div v-for="channel in channels" :key="channel.label" class="contact-channels__item">
        <AppIcon :name="channel.icon" :size="22" class="contact-channels__icon" />
        <div>
          <dt class="contact-channels__label">{{ channel.label }}</dt>
          <dd class="contact-channels__value">{{ channel.value }}</dd>
        </div>
      </div>
    </dl>
    <ContactForm />
  </InfoPage>
</template>

<style scoped lang="scss">
.contact-channels {
  display: grid;
  gap: var(--space-3);
  margin: 0;

  @include tablet {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  &__item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-bg-soft);
  }

  &__icon {
    color: var(--color-primary);
  }

  &__label {
    font-size: var(--font-size-sm);
  }

  &__value {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-strong);
    overflow-wrap: anywhere;
  }
}
</style>
