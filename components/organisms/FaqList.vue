<script setup lang="ts">
import type { FaqGroup } from '~/types'

/** Sıkça sorulan sorular: gruplu akordeon ve soru/cevap metninde anlık arama. */
interface Props {
  groups: FaqGroup[]
}

const props = defineProps<Props>()

const term = ref('')
// Türkçe büyük/küçük harf: "İade" ↔ "iade", "KARGO" ↔ "kargo"
const normalize = (text: string): string => text.toLocaleLowerCase('tr-TR')

const filtered = computed<FaqGroup[]>(() => {
  const q = normalize(term.value.trim())
  if (!q) return props.groups
  return props.groups
    .map((group) => ({ ...group, items: group.items.filter((i) => normalize(`${i.question} ${i.answer}`).includes(q)) }))
    .filter((group) => group.items.length > 0)
})
const count = computed(() => filtered.value.reduce((sum, group) => sum + group.items.length, 0))
</script>

<template>
  <div class="faq-list">
    <AppInput v-model="term" type="search" icon="search" placeholder="Sorularda ara" aria-label="Sorularda ara" />
    <p class="visually-hidden" role="status">{{ term.trim() ? `${count} soru bulundu` : '' }}</p>

    <section v-for="group in filtered" :key="group.id" class="faq-list__group" :aria-labelledby="`faq-${group.id}`">
      <AppHeading :id="`faq-${group.id}`" :level="2" size="md">{{ group.title }}</AppHeading>
      <AccordionItem v-for="item in group.items" :key="item.question" :title="item.question">{{ item.answer }}</AccordionItem>
    </section>

    <EmptyState v-if="!count" icon="search" title="Eşleşen soru bulunamadı" description="Farklı bir kelime deneyin veya bize yazın.">
      <AppButton to="/iletisim" icon-left="mail">Bize yazın</AppButton>
    </EmptyState>
  </div>
</template>

<style scoped lang="scss">
.faq-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  &__group {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
}
</style>
