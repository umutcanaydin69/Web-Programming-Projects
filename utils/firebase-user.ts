import type { User as FirebaseUser } from 'firebase/auth'
import type { User } from '~/types'

/** Firebase kullanıcısını uygulamanın `User` tipine çevirir (store'a SDK nesnesi konmaz). */
export function toAppUser(user: FirebaseUser): User {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
    createdAt: new Date(user.metadata.creationTime ?? Date.now()).toISOString(),
  }
}
