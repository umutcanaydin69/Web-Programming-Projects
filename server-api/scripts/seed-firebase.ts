/**
 * Test kullanıcısı, kayıtlı adresi ve örnek siparişi oluşturur.
 *
 *   npm run seed:emulator   yerel emülatör (değerler emulator.env'den)
 *   npm run seed            .env'deki Firebase projesi (SEED_USER_EMAIL ve SEED_USER_PASSWORD doldurulmalı)
 *
 * Site ile aynı yoldan, kullanıcının kendi oturumuyla yazar: güvenlik kuralları burada da geçerlidir.
 * Yeniden çalıştırılabilir; var olan hesap, profil, adres ve sipariş değişmez.
 */
import { readFileSync } from 'node:fs'
import { randomInt } from 'node:crypto'
import { FirebaseError, initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  updateProfile,
  type Auth,
  type User as FirebaseUser,
} from 'firebase/auth'
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocsFromServer,
  getFirestore,
  query,
  where,
  writeBatch,
} from 'firebase/firestore'
import type { Address, CartItem, Order, Product, User } from '../../types/index.js'

const DISPLAY_NAME = 'Test Kullanıcısı'
const PHONE = '0555 000 00 00'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} boş. Değeri ${envFile} dosyasına yazın.`)
  return value
}

async function signInOrRegister(auth: Auth, email: string, password: string): Promise<FirebaseUser> {
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(user, { displayName: DISPLAY_NAME })
    return user
  } catch (error) {
    if (!(error instanceof FirebaseError) || error.code !== 'auth/email-already-in-use') throw error
    return (await signInWithEmailAndPassword(auth, email, password)).user
  }
}

const round = (value: number): number => Math.round(value * 100) / 100

/** Katalogdaki ilk iki varyantsız, stokta olan ürün */
function sampleItems(): CartItem[] {
  const products = JSON.parse(readFileSync(new URL('../data/products.json', import.meta.url), 'utf8')) as Product[]
  return products
    .filter((p) => p.variants.length === 0 && p.stock >= 2)
    .slice(0, 2)
    .map((p, i) => ({
      productId: p.id,
      slug: p.slug,
      title: p.title,
      image: p.images[0] ?? '',
      price: p.price,
      listPrice: p.listPrice,
      quantity: i + 1,
      stock: p.stock,
    }))
}

/** Sitedeki biçimle aynı: "SP-261220-K7M2QX" (bkz. utils/order.ts) */
function createOrderId(now: string): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const random = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return `SP-${now.slice(2, 10).replace(/-/g, '')}-${random}`
}

function sampleOrder(userId: string, address: Address, now: string): Order {
  const items = sampleItems()
  const subtotal = round(items.reduce((sum, i) => sum + i.price * i.quantity, 0))
  const listTotal = items.reduce((sum, i) => sum + i.listPrice * i.quantity, 0)
  const shippingFee = 89.9
  return {
    id: createOrderId(now),
    userId,
    items,
    address,
    shippingMethod: { id: 'express', label: 'Hızlı Kargo', description: 'Ertesi gün teslimat', fee: shippingFee, estimatedDays: '1 iş günü' },
    paymentMethod: 'transfer',
    subtotal,
    shippingFee,
    discount: round(listTotal - subtotal),
    total: round(subtotal + shippingFee),
    status: 'pending',
    statusHistory: [{ status: 'pending', at: now }],
    createdAt: now,
  }
}

async function seed(): Promise<void> {
  process.loadEnvFile(envFile)
  const app = initializeApp({
    apiKey: required('NUXT_PUBLIC_FIREBASE_API_KEY'),
    authDomain: required('NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: required('NUXT_PUBLIC_FIREBASE_PROJECT_ID'),
    appId: required('NUXT_PUBLIC_FIREBASE_APP_ID'),
  })
  const email = required('SEED_USER_EMAIL')
  const password = required('SEED_USER_PASSWORD')
  const auth = getAuth(app)
  const db = getFirestore(app)
  const emulator = process.env.NUXT_PUBLIC_FIREBASE_EMULATOR_HOST
  if (emulator) {
    connectAuthEmulator(auth, `http://${emulator}:9099`, { disableWarnings: true })
    connectFirestoreEmulator(db, emulator, 8080)
  }

  const { uid } = await signInOrRegister(auth, email, password)
  const owned = (name: string) => getDocsFromServer(query(collection(db, name), where('userId', '==', uid)))
  const [profile, addresses, orders] = await Promise.all([getDoc(doc(db, 'users', uid)), owned('addresses'), owned('orders')])

  const now = new Date().toISOString()
  const address: Address = {
    id: doc(collection(db, 'addresses')).id,
    title: 'Ev',
    fullName: DISPLAY_NAME,
    phone: PHONE,
    city: 'Ankara',
    district: 'Çankaya',
    line: 'Örnek Mahallesi, Deneme Sokak No: 1 Daire: 2',
    postalCode: '06500',
    isDefault: true,
  }

  // Ya hep ya hiç: yarım kalan bir çalıştırma eksik veri bırakmaz
  const batch = writeBatch(db)
  const created: string[] = []
  if (!profile.exists()) {
    const user: User = { uid, email, displayName: DISPLAY_NAME, phone: PHONE, createdAt: now }
    batch.set(doc(db, 'users', uid), user)
    created.push('profil')
  }
  if (addresses.empty) {
    batch.set(doc(db, 'addresses', address.id), { ...address, userId: uid })
    created.push('adres')
  }
  if (orders.empty) {
    const order = sampleOrder(uid, address, now)
    batch.set(doc(db, 'orders', order.id), order)
    created.push(`sipariş ${order.id}`)
  }
  await batch.commit()

  console.log(`[seed] ${emulator ? 'Emülatör' : 'Firebase projesi'}: ${email}`)
  console.log(created.length ? `[seed] Oluşturuldu: ${created.join(', ')}` : '[seed] Her şey zaten var, değişiklik yapılmadı.')
}

const envFile = process.argv[2] ?? 'emulator.env'

seed()
  .then(() => process.exit(0)) // Firestore bağlantısı süreci açık tutar
  .catch((error: unknown) => {
    console.error('[seed] Başarısız:', error instanceof Error ? error.message : error)
    process.exit(1)
  })
