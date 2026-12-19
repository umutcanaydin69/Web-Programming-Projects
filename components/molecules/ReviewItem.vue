<script setup lang="ts">
import type { Review } from '~/types'

interface Props {
  review: Review
  likes?: number
  dislikes?: number
  /** Kullanıcının bu yoruma verdiği oy */
  myVote?: 'up' | 'down' | null
}

const props = withDefaults(defineProps<Props>(), { likes: 0, dislikes: 0, myVote: null })

defineEmits<{ vote: [direction: 'up' | 'down'] }>()

const initials = computed(() =>
  props.review.userName
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toLocaleUpperCase('tr-TR'),
)

/** Ada göre sabit bir avatar rengi */
const avatarHue = computed(() => [...props.review.userName].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 0))

/** Gizlilik için soyadı maskelenir: "Ahmet K." zaten kısa; "Ahmet Kaya" → "Ahmet K***" */
const maskedName = computed(() => {
  const [first = '', ...rest] = props.review.userName.split(' ')
  const last = rest.join(' ')
  if (!last || last.endsWith('.')) return props.review.userName
  return `${first} ${last[0]}***`
})
</script>

<template>
  <article class="review-item">
    <header class="review-item__header">
      <span class="review-item__avatar" :style="{ background: `hsl(${avatarHue} 55% 45%)` }" aria-hidden="true">
        {{ initials }}
      </span>
      <div class="review-item__meta">
        <strong>{{ maskedName }}</strong>
        <time :datetime="review.createdAt">{{ formatDate(review.createdAt) }}</time>
      </div>
      <AppRating :model-value="review.rating" color="gold" size="sm" class="review-item__rating" />
    </header>

    <h4 class="review-item__title">{{ review.title }}</h4>
    <p class="review-item__comment">{{ review.comment }}</p>

    <!-- "Yorumlarım" sayfası oylama yerine düzenle/sil düğmelerini koyar -->
    <slot name="footer">
      <footer class="review-item__votes">
        <span>Bu yorum faydalı mı?</span>
        <button
          type="button"
          class="review-item__vote"
          :class="{ 'review-item__vote--active': myVote === 'up' }"
          :aria-pressed="myVote === 'up'"
          aria-label="Faydalı"
          @click="$emit('vote', 'up')"
        >
          <AppIcon name="thumb-up" :size="16" /> {{ likes }}
        </button>
        <button
          type="button"
          class="review-item__vote"
          :class="{ 'review-item__vote--active': myVote === 'down' }"
          :aria-pressed="myVote === 'down'"
          aria-label="Faydalı değil"
          @click="$emit('vote', 'down')"
        >
          <AppIcon name="thumb-down" :size="16" /> {{ dislikes }}
        </button>
      </footer>
    </slot>
  </article>
</template>

<style scoped lang="scss">
.review-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--color-border);

  &__header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__avatar {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    color: #fff;
    font-weight: var(--font-weight-semibold);
  }

  &__meta {
    display: flex;
    flex-direction: column;
    line-height: 1.3;

    strong {
      color: var(--color-text-strong);
    }
    time {
      font-size: var(--font-size-xs);
      color: var(--color-text-muted);
    }
  }

  &__rating {
    margin-left: auto;
  }

  &__title {
    font-size: var(--font-size-md);
  }

  &__title,
  &__comment {
    overflow-wrap: anywhere;
  }

  &__comment {
    white-space: pre-line; // kullanıcının satır sonları korunur
  }

  &__votes {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__vote {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1) var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: none;
    color: var(--color-text);
    font-size: var(--font-size-xs);

    &:hover,
    &--active {
      border-color: var(--color-primary);
      color: var(--color-primary);
    }
  }
}
</style>
