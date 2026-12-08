import type { LucideIcon } from 'lucide-react'

export type ActionButtonVariant = 'neutral' | 'danger' | 'primary'

export function ActionButton({ icon: Icon, label, variant = 'neutral', disabled = false, title, onClick }: {
  icon: LucideIcon
  label: string
  variant?: ActionButtonVariant
  disabled?: boolean
  title?: string
  onClick: () => void
}) {
  return <button type="button" className={'action-button action-button-' + variant} disabled={disabled} title={title || label} aria-label={label} onClick={onClick}>
    <Icon size={15} strokeWidth={2} aria-hidden="true" />
    <span>{label}</span>
  </button>
}