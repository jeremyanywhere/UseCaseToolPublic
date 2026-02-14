import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useWizardStore } from '../../store/wizardStore'
import { TOTAL_STEPS } from '../../constants/steps'

export function WizardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { step, goToStep } = useWizardStore()

  const pathStep = Number(location.pathname.split('/').pop())
  const currentStep = Number.isNaN(pathStep) ? step : pathStep

  const handleNav = (delta: number) => {
    const next = Math.min(Math.max(1, currentStep + delta), TOTAL_STEPS)
    goToStep(next)
    navigate(`/step/${next}`)
  }

  return (
    <div className="min-h-screen bg-[#ECFAFC] px-4 py-10 text-winwaiv-gray">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <img
          src="./official_logo_transparent.png"
          alt="Winwaiv logo"
          className="h-10 w-auto"
        />
        <div className="rounded-3xl bg-white p-10 shadow-lg">
          <div className="mb-8 text-xs font-semibold tracking-widest text-slate-500">
            QUESTION {currentStep} OF {TOTAL_STEPS}
          </div>
          <Outlet context={{ currentStep, handleNav }} />
        </div>
      </div>
    </div>
  )
}
