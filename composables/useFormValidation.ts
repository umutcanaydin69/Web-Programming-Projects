import type { Ref } from 'vue'
import type { ValidationRule } from '~/utils/validators'

type FormValues = Record<string, unknown>
export type FormSchema<T extends FormValues> = { [K in keyof T]?: ValidationRule<T[K], T>[] }

/**
 * Form durumu ve doğrulama: giriş, kayıt, adres, ödeme formlarında ortak kullanılır.
 * Hatalar alan "dokunulduktan" (blur) veya gönderim denendikten sonra gösterilir.
 *
 * Örnek:
 *   const { values, errors, touch, handleSubmit } = useFormValidation(
 *     { email: '', password: '' },
 *     { email: [rules.required(), rules.email()], password: [rules.required(), rules.minLength(6)] },
 *   )
 */
export function useFormValidation<T extends FormValues>(initial: T, schema: FormSchema<T>) {
  const values = ref(structuredClone(initial)) as Ref<T>
  const errors = ref<Partial<Record<keyof T, string>>>({}) as Ref<Partial<Record<keyof T, string>>>
  const touched = ref<Partial<Record<keyof T, boolean>>>({}) as Ref<Partial<Record<keyof T, boolean>>>
  const submitAttempted = ref(false)
  const submitting = ref(false)

  const keys = Object.keys(schema) as Array<keyof T>

  function runRules(key: keyof T): string | undefined {
    for (const rule of schema[key] ?? []) {
      const result = rule(values.value[key], values.value)
      if (result !== true) return result
    }
    return undefined
  }

  function validateField(key: keyof T): boolean {
    const message = runRules(key)
    if (message) errors.value[key] = message
    else delete errors.value[key]
    return !message
  }

  function validate(): boolean {
    let ok = true
    for (const key of keys) ok = validateField(key) && ok
    return ok
  }

  /** Alan odaktan çıkınca çağrılır (@blur) */
  function touch(key: keyof T): void {
    touched.value[key] = true
    validateField(key)
  }

  /** Gösterilecek hata: yalnızca dokunulmuş alanlar veya gönderim denendiyse */
  function errorOf(key: keyof T): string | undefined {
    return touched.value[key] || submitAttempted.value ? errors.value[key] : undefined
  }

  // Hatalı alan düzeltilirken mesaj anında güncellensin (ör. şifre tekrarı)
  watch(
    values,
    () => {
      for (const key of keys) if (touched.value[key] || submitAttempted.value) validateField(key)
    },
    { deep: true },
  )

  const isValid = computed(() => keys.every((key) => runRules(key) === undefined))

  function reset(next: T = initial): void {
    values.value = structuredClone(next)
    errors.value = {}
    touched.value = {}
    submitAttempted.value = false
  }

  /** Gönderimi sarar: geçersizse ilk hatalı alana odaklanır, geçerliyse `onValid` çalışır */
  function handleSubmit(onValid: (values: T) => Promise<void> | void) {
    return async (event?: Event): Promise<void> => {
      event?.preventDefault()
      // Alan yalnızca bu formda aranır: modaldaki ve sayfadaki formda aynı adlı alanlar olabilir
      const form = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null
      submitAttempted.value = true
      if (!validate()) {
        const first = keys.find((key) => errors.value[key])
        if (first && import.meta.client) (form ?? document).querySelector<HTMLElement>(`[name="${String(first)}"]`)?.focus()
        return
      }
      submitting.value = true
      try {
        await onValid(values.value)
      } finally {
        submitting.value = false
      }
    }
  }

  return { values, errors, touched, submitting, isValid, validate, validateField, touch, errorOf, reset, handleSubmit }
}
