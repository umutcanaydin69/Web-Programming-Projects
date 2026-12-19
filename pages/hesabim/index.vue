<script setup lang="ts">
useSeoMeta({ title: 'Profilim | BKM Kitap Klon', robots: 'noindex' })

const { getProfile } = useAuth()
const { data: profile, loading, error, load } = useLoad(getProfile, 'Profiliniz yüklenemedi.')
</script>

<template>
  <div class="profile-page">
    <AppHeading :level="1" size="lg">Profilim</AppHeading>
    <div class="profile-page__grid">
      <section class="profile-page__card">
        <AppHeading :level="2" size="sm">Kişisel bilgiler</AppHeading>
        <div v-if="loading" aria-busy="true"><AppSkeleton height="280px" /></div>
        <template v-else-if="error">
          <FormAlert :message="error" />
          <AppButton variant="outline" @click="load">Tekrar Dene</AppButton>
        </template>
        <template v-else-if="profile">
          <ProfileForm :profile="profile" />
          <p>Üyelik tarihi: {{ formatDate(profile.createdAt) }}</p>
        </template>
      </section>
      <section class="profile-page__card">
        <AppHeading :level="2" size="sm">Şifre değiştir</AppHeading>
        <PasswordChangeForm />
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
.profile-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__grid {
    display: grid;
    gap: var(--space-5);

    @include desktop {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }
  }

  &__card {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-4);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
  }
}
</style>
