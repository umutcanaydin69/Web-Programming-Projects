import type { Address } from '~/types'

export type AddressInput = Omit<Address, 'id'>
type AddressDocument = Address & { userId: string }

/** Kullanıcının kayıtlı adresleri (Firestore `addresses`). Hatalar çağırana fırlatılır. */
export function useAddresses() {
  const auth = useAuthStore()
  const checkout = useCheckoutStore()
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
    await writeNow([address, ...demoted].map((a) => toWrite(a, userId)))
    return address
  }

  const toWrite = (address: Address, userId: string) => ({ name: 'addresses' as const, id: address.id, data: { ...address, userId } })

  /** Varsayılan adres düzenlenirken varsayılan kalır: kullanıcı varsayılansız kalmasın */
  async function updateAddress(id: string, input: AddressInput): Promise<Address> {
    const userId = requireUid()
    const existing = await listAddresses()
    const current = existing.find((a) => a.id === id)
    if (!current) throw new Error('Adres bulunamadı')
    const address: Address = { ...input, id, isDefault: input.isDefault || current.isDefault }
    const demoted = address.isDefault
      ? existing.filter((a) => a.isDefault && a.id !== id).map((a) => ({ ...a, isDefault: false }))
      : []
    await writeNow([address, ...demoted].map((a) => toWrite(a, userId)))
    // Yarım kalan ödemede adresin eski hâli kalmasın
    if (checkout.address?.id === id) checkout.setAddress(address)
    return address
  }

  async function setDefaultAddress({ id, ...address }: Address): Promise<void> {
    await updateAddress(id, { ...address, isDefault: true })
  }

  /** Varsayılan adres silinirse sıradaki adres aynı işlemde varsayılan olur. */
  async function removeAddress(id: string): Promise<void> {
    const userId = requireUid()
    const existing = await listAddresses()
    const rest = existing.filter((a) => a.id !== id)
    const next = rest.some((a) => a.isDefault) ? undefined : rest[0]
    await writeNow([
      { name: 'addresses', id, data: null },
      ...(next ? [toWrite({ ...next, isDefault: true }, userId)] : []),
    ])
    if (checkout.address?.id === id) checkout.clearAddress()
  }

  return { listAddresses, createAddress, updateAddress, setDefaultAddress, removeAddress }
}
