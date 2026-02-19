interface WizardHeadingProps {
  title: string
  description: string
  helper?: string
}

export function WizardHeading({ title, description, helper }: WizardHeadingProps) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 text-sm text-slate-600">{description}</p>
      {helper && <p className="mt-2 text-xs text-slate-400">{helper}</p>}
    </header>
  )
}
