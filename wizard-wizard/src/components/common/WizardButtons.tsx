interface WizardButtonsProps {
  onBack: () => void
  isFinal?: boolean
  canContinue: boolean
  loading?: boolean
  disableBack?: boolean
}

export function WizardButtons({ onBack, isFinal, canContinue, loading, disableBack }: WizardButtonsProps) {
  return (
    <div className="mt-8 flex items-center gap-4">
      <button
        type="button"
        disabled={disableBack}
        className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 disabled:opacity-40"
        onClick={onBack}
      >
        ← Back
      </button>
      <button
        type="submit"
        disabled={!canContinue || loading}
        className="rounded-full bg-winwaiv-teal px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Submitting…' : isFinal ? 'Generate My Report →' : 'Continue →'}
      </button>
    </div>
  )
}
