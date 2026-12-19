import type { Product, Review } from '~/types'

export interface ReviewInput {
  rating: number
  title: string
  comment: string
}

/** Yorumun bağlandığı ürün; kayıtlı bir `Review` da bu alanları taşır */
export type ReviewTarget = Pick<Review, 'productId' | 'productSlug' | 'productTitle'>

export const toReviewTarget = (p: Product): ReviewTarget => ({ productId: p.id, productSlug: p.slug, productTitle: p.title })

const newestFirst = (a: Review, b: Review): number => b.createdAt.localeCompare(a.createdAt)

/** Kullanıcı yorumları (Firestore `reviews`). Örnek yorumlar ayrıca API'den gelir. */
export function useReviews() {
  const auth = useAuthStore()
  const { getDocument, listOwned, listWhere, writeNow } = useFirestore()

  function requireUid(): string {
    if (!auth.user) throw new Error('Oturum kapalı')
    return auth.user.uid
  }

  async function listMyReviews(): Promise<Review[]> {
    return (await listOwned<Review>('reviews', requireUid())).sort(newestFirst)
  }

  /** Herkese açıktır, giriş gerektirmez */
  function listProductReviews(productId: string): Promise<Review[]> {
    return listWhere<Review>('reviews', 'productId', productId)
  }

  /** Belge kimliği kullanıcı + üründür: ikinci kez yazmak yeni yorum açmaz, öncekini günceller. */
  async function saveReview(target: ReviewTarget, input: ReviewInput): Promise<Review> {
    const userId = requireUid()
    const id = `${userId}_${target.productId}`
    const existing = await getDocument<Review>('reviews', id)
    const review: Review = {
      id,
      productId: target.productId,
      productSlug: target.productSlug,
      productTitle: target.productTitle,
      userId,
      userName: publicName(auth.user?.displayName ?? ''),
      rating: input.rating,
      title: input.title.trim(),
      comment: input.comment.trim(),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }
    await writeNow([{ name: 'reviews', id, data: review }])
    return review
  }

  async function removeReview(id: string): Promise<void> {
    await writeNow([{ name: 'reviews', id, data: null }])
  }

  return { listMyReviews, listProductReviews, saveReview, removeReview }
}
