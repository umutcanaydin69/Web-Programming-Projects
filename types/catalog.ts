import type { PaginatedResponse } from './api.js'

/** Başka bir kayda kısa bağlantı (kartlarda ad + link göstermek için) */
export interface EntityRef {
  id: string
  slug: string
  name: string
}

export type ProductType = 'book' | 'stationery' | 'hobby'

/** Kitapta cilt türü, kırtasiye/hobide renk seçimi */
export interface ProductVariant {
  id: string
  kind: 'binding' | 'color'
  label: string
  /** Ana fiyata eklenecek tutar (TL), negatif olabilir */
  priceDelta: number
  stock: number
  /** Renk varyantlarında örnek renk kodu */
  swatch?: string
}

export interface BookDetails {
  isbn: string
  pageCount: number
  language: string
  coverType: string
  paperType: string
  dimensions: string
  edition: number
}

export interface Product {
  id: string
  slug: string
  title: string
  type: ProductType
  /** Ürünün bağlı olduğu en alt kategori */
  category: EntityRef
  /** Kökten yaprağa kategori slug'ları (üst kategoride filtreleme için) */
  categoryPath: string[]
  publisher: EntityRef
  authors: EntityRef[]
  /** Satış fiyatı (TL) */
  price: number
  /** İndirimsiz liste fiyatı (TL) */
  listPrice: number
  /** 0-100 arası indirim yüzdesi */
  discountRate: number
  stock: number
  images: string[]
  description: string
  rating: number
  reviewCount: number
  salesCount: number
  /** ISO tarih (YYYY-MM-DD) */
  publishedAt: string
  tags: string[]
  variants: ProductVariant[]
  bookDetails?: BookDetails
}

export interface Category {
  id: string
  slug: string
  name: string
  parentId: string | null
  description: string
  image: string
  /** Alt kategoriler dahil ürün sayısı (API hesaplar) */
  productCount: number
}

/** Mega menü için ağaç düğümü */
export interface CategoryNode extends Category {
  children: CategoryNode[]
}

/** `GET /api/categories/:slug` yanıtı */
export interface CategoryDetail extends Category {
  breadcrumb: EntityRef[]
  children: Category[]
}

/** Marka / mağaza karşılığı */
export interface Publisher {
  id: string
  slug: string
  name: string
  description: string
  logo: string
  foundedYear: number
  city: string
  productCount: number
}

export interface Author {
  id: string
  slug: string
  name: string
  bio: string
  photo: string
  birthYear: number
  nationality: string
  productCount: number
}

export interface Campaign {
  id: string
  slug: string
  title: string
  description: string
  image: string
  /** Kartta gösterilecek kısa etiket, ör. "3 Al 2 Öde" */
  badge: string
  startsAt: string
  endsAt: string
  productIds: string[]
}

/** Liste uçlarında kampanya; ürün id'leri yerine sayısı döner */
export type CampaignSummary = Omit<Campaign, 'productIds'> & { productCount: number }

export interface Banner {
  id: string
  title: string
  subtitle: string
  image: string
  imageMobile: string
  href: string
  cta: string
  order: number
}

export type ProductSort =
  | 'recommended'
  | 'bestseller'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'discount'
  | 'rating'
  | 'name-asc'

/** `GET /api/products` sorgu parametreleri */
export interface ProductFilters {
  /** Virgülle ürün kimlikleri (favoriler sayfası güncel fiyat ve stoku bununla alır) */
  ids?: string
  category?: string
  /** Virgülle birden fazla yayınevi: "a-yayinlari,b-kitap" */
  publisher?: string
  /** Virgülle birden fazla yazar */
  author?: string
  type?: ProductType
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  q?: string
  sort?: ProductSort
  page?: number
  limit?: number
}

export interface FacetOption {
  slug: string
  name: string
  count: number
}

/** Filtre kenar çubuğunun seçenekleri (mevcut sonuç kümesine göre) */
export interface ProductFacets {
  categories: FacetOption[]
  publishers: FacetOption[]
  authors: FacetOption[]
  price: { min: number; max: number }
}

export interface ProductListResponse extends PaginatedResponse<Product> {
  facets: ProductFacets
}

export interface SearchSuggestions {
  products: Pick<Product, 'id' | 'slug' | 'title' | 'images' | 'price'>[]
  authors: EntityRef[]
  publishers: EntityRef[]
  categories: EntityRef[]
}

/** `GET /api/home` vitrin verisi */
export interface HomeData {
  banners: Banner[]
  bestSellers: Product[]
  newArrivals: Product[]
  discounted: Product[]
  featuredCategories: Category[]
  campaigns: CampaignSummary[]
  featuredPublishers: Publisher[]
}
