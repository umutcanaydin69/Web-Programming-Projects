import type { Address } from '~/types'

export type AddressInput = Omit<Address, 'id'>
type AddressDocument = Address & { userId: string }

/** Kullanıcının kayıtlı adresleri (Firestore `addresses`). Hatalar çağırana fırlatılır. */
export function useAddresses() {
  const auth = useAuthStore()
  const { listOwned, newId, writeNow } = useFirestore()

  function requireUid(): string {
    if (!auth.user) throw new Error('Oturum kapalı')
    return auth.user.uid
  }

  /** Varsayılan adres başta, diğerleri ada göre */
  async function listAddresses(): Promise<Address[]> {
    const documents = await listOwned<AddressDocument>('addresses', requireUid())
    return documents
      .map(({ userId: _userId, ...address }) => address)
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.title.localeCompare(b.title, 'tr'))
  }

  /** İlk adres her zaman varsayılandır; yeni varsayılan seçilince eskisi aynı işlemde kaldırılır. */
  async function createAddress(input: AddressInput): Promise<Address> {
    const userId = requireUid()
    const existing = await listAddresses()
    const address: Address = { ...input, id: await newId('addresses'), isDefault: input.isDefault || existing.length === 0 }
    const demoted = address.isDefault ? existing.filter((a) => a.isDefault).map((a) => ({ ...a, isDefault: false })) : []
    await writeNow([address, ...demoted].map((a) => ({ name: 'addresses' as const, id: a.id, data: { ...a, userId } })))
    return address
  }

  return { listAddresses, createAddress }
}
