import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Author, Banner, Campaign, Category, Product, Publisher, Review } from '../../../types/index.js'

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data')

function load<T>(name: string): T {
  const raw = readFileSync(join(DATA_DIR, `${name}.json`), 'utf8')
  return JSON.parse(raw) as T
}

/** JSON dosyaları açılışta bir kez okunur; sayımlar ürün listesinden hesaplanır. */
const products = load<Product[]>('products')
const categories = load<Category[]>('categories').map((c) => ({
  ...c,
  productCount: products.filter((p) => p.categoryPath.includes(c.slug)).length,
}))
const publishers = load<Publisher[]>('publishers').map((p) => ({
  ...p,
  productCount: products.filter((x) => x.publisher.id === p.id).length,
}))
const authors = load<Author[]>('authors').map((a) => ({
  ...a,
  productCount: products.filter((x) => x.authors.some((y) => y.id === a.id)).length,
}))

export const db = {
  products,
  categories,
  publishers,
  authors,
  reviews: load<Review[]>('reviews'),
  campaigns: load<Campaign[]>('campaigns'),
  banners: load<Banner[]>('banners').sort((a, b) => a.order - b.order),
} as const
