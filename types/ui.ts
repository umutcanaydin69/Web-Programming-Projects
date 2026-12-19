/** Arayüz bileşenlerinin paylaştığı tipler */

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export type ColorVariant = 'primary' | 'success' | 'neutral' | 'warning' | 'dark'
