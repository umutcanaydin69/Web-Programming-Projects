<script setup lang="ts">
/**
 * Yayınevi / yazar listesi: baş harf süzgeci + kutucuk ızgarası. Seçili harf URL'de (?harf=A),
 * böylece sunucu da süzülmüş listeyi üretir. Liste küçük olduğu için tamamı tek istekte gelir.
 */
interface DirectoryItem {
  id: string
  slug: string
  name: string
  image: string
  count: number
}

interface Props {
  items: DirectoryItem[]
  /** Kutucuk bağlantısının öneki, ör. "/yayinevi" */
  basePath: string
  round?: boolean
}

const props = withDefaults(defineProps<Props>(), { round: false })

const route = useRoute()
const initial = (name: string): string => name.trim().charAt(0).toLocaleUpperCase('tr-TR')

/** Yalnızca listede karşılığı olan harfler, Türkçe alfabe sırasıyla */
const letters = computed(() => [...new Set(props.items.map((i) => initial(i.name)))].sort((a, b) => a.localeCompare(b, 'tr')))

const active = computed(() => {
  const h = route.query.harf
  const value = typeof h === 'string' ? h.toLocaleUpperCase('tr-TR') : ''
  return letters.value.includes(value) ? value : ''
})

const visible = computed(() => (active.value ? props.items.filter((i) => initial(i.name) === active.value) : props.items))
</script>

<template>
  <div class="directory">
    <nav class="directory__letters" aria-label="Baş harfe göre süz">
      <NuxtLink :to="{ query: {} }" class="directory__letter" :class="{ 'directory__letter--active': !active }">Tümü</NuxtLink>
      <NuxtLink
        v-for="l in letters"
        :key="l"
        :to="{ query: { harf: l } }"
        class="directory__letter"
        :class="{ 'directory__letter--active': active === l }"
        :aria-current="active === l ? 'true' : undefined"
      >
        {{ l }}
      </NuxtLink>
    </nav>

    <ul class="directory__grid">
      <li v-for="i in visible" :key="i.id">
        <DirectoryTile :to="`${basePath}/${i.slug}`" :name="i.name" :image="i.image" :count="i.count" :round="round" />
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.directory {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  &__letters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__letter {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 36px;
    height: 36px;
    padding: 0 var(--space-2);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);

    &:hover {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }

    &--active {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: #fff;

      &:hover {
        color: #fff;
      }
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;

    @include tablet {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-4);
    }
    @include desktop {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }
}
</style>
