import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { useNavigate } from 'react-router-dom'

const API_PLACEHOLDER = 'TODO: wire POST /generate_report'

export function Confirmation() {
  const { data, reset } = useWizardStore()
  const navigate = useNavigate()

  const handleStartOver = () => {
    reset()
    navigate('/step/1')
  }

  return (
    <div>
      <WizardHeading
        title="Your responses are ready to submit"
        description="Click below to generate your bespoke AI readiness report."
      />
      <div className="rounded-2xl bg-winwaiv-teal-light/60 p-6">
        <p className="text-slate-700">
          Thanks, {data.contact.name || 'there'}! When you run the final step we’ll send your report to{' '}
          <span className="font-semibold text-winwaiv-teal">{data.contact.email || 'your email'}.</span>
        </p>
        <p className="mt-4 text-xs uppercase tracking-widest text-slate-500">API CALL PLACEHOLDER</p>
        <p className="text-sm text-slate-600">{API_PLACEHOLDER}</p>
      </div>
      <div className="mt-6 flex gap-4">
        <button onClick={handleStartOver} className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700">
          Start Over
        </button>
        <button className="rounded-full bg-winwaiv-teal px-6 py-3 text-sm font-semibold text-white">
          Generate Report →
        </button>
      </div>
    </div>
  )
}
