import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useWizardStore } from '../../store/wizardStore'
import { TOTAL_STEPS } from '../../constants/steps'
import logo from '../../official_logo_transparent.png'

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
      <img
        src={logo}
        alt="Winwaiv logo"
        className="absolute left-4 top-4 h-12 w-auto object-contain"
      />
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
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
