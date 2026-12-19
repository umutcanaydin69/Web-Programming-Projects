const MESSAGES: Record<string, string> = {
  // Hangisinin yanlış olduğu bilerek söylenmez: kayıtlı e-postalar dışarıdan denenerek bulunamasın
  'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
  'auth/user-not-found': 'E-posta adresi veya şifre hatalı.',
  'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
  'auth/invalid-email': 'Geçerli bir e-posta adresi girin.',
  'auth/email-already-in-use': 'Bu e-posta adresiyle bir hesap zaten var. Giriş yapmayı deneyin.',
  'auth/weak-password': 'Şifre çok zayıf, daha uzun bir şifre seçin.',
  'auth/password-does-not-meet-requirements': 'Şifre güvenlik koşullarını karşılamıyor.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Bir süre sonra tekrar deneyin.',
  'auth/network-request-failed': 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.',
  'auth/operation-not-allowed': 'E-posta ile giriş Firebase konsolunda açılmamış.',
  'permission-denied': 'Bu işlem için yetkiniz yok.',
  unavailable: 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.',
}

/** Firebase hatalarının `code` alanı; Firebase hatası değilse undefined */
export function firebaseErrorCode(error: unknown): string | undefined {
  return isRecord(error) && typeof error.code === 'string' ? error.code : undefined
}

/** Firebase Auth / Firestore hatasını kullanıcıya gösterilecek Türkçe mesaja çevirir. */
export function getFirebaseErrorMessage(error: unknown, fallback = 'Bir hata oluştu, lütfen tekrar deneyin.'): string {
  if (error instanceof Error && error.message === 'firebase/not-configured') {
    return 'Firebase ayarları eksik: .env dosyasını doldurun.'
  }
  return MESSAGES[firebaseErrorCode(error) ?? ''] ?? fallback
}
