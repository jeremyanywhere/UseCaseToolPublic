import { clsx } from 'clsx'

interface ChipSelectProps {
  label: string
  active?: boolean
  onClick?: () => void
}

export function ChipSelect({ label, active, onClick }: ChipSelectProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'rounded-full border px-4 py-2 text-sm font-medium transition',
        active
          ? 'border-winwaiv-teal bg-winwaiv-teal/10 text-winwaiv-teal'
          : 'border-slate-200 text-slate-600 hover:border-winwaiv-teal'
      )}
    >
      {label}
    </button>
  )
}
