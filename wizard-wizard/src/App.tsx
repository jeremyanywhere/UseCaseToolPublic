import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { WizardLayout } from './components/layout/WizardLayout'
import { Step1Contact } from './components/steps/Step1Contact'
// import { Step2Team } from './components/steps/Step2Team' // Hidden - fields set to "NOT USED"
import { Step3Bottlenecks } from './components/steps/Step3Bottlenecks'
import { Step4Priorities } from './components/steps/Step4Priorities'
import { Step5AiMaturity } from './components/steps/Step5AiMaturity'
import { Step6ImpactAreas } from './components/steps/Step6ImpactAreas'
import { Step7Blockers } from './components/steps/Step7Blockers'
import { Confirmation } from './components/steps/Confirmation'

const steps = [
  Step1Contact,
  // Step2Team is hidden - skipped in wizard flow
  Step3Bottlenecks,
  Step4Priorities,
  Step5AiMaturity,
  Step6ImpactAreas,
  Step7Blockers,
]

function App() {
  return (
    <BrowserRouter basename="/usecasefinder">
      <Routes>
        <Route element={<WizardLayout />}>
          {steps.map((Component, index) => (
            <Route key={index} path={`/step/${index + 1}`} element={<Component />} />
          ))}
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="/" element={<Navigate to="/step/1" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
