import { useState } from 'react'
import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { useNavigate } from 'react-router-dom'
import { logFormData, getUseCases, generateReport, downloadBlob } from '../../lib/api'

type GenerationStatus = 'idle' | 'fetching-use-cases' | 'generating-report' | 'complete' | 'error'

export function Confirmation() {
  const { data, reset } = useWizardStore()
  const navigate = useNavigate()
  const [status, setStatus] = useState<GenerationStatus>('idle')
  const [error, setError] = useState<string>('')
  const [isGenerating, setIsGenerating] = useState(false)

  // Log component initialization
  console.log('🎯 Confirmation component loaded!')
  console.log('📊 Current data:', data)

  const handleStartOver = () => {
    console.log('🔄 Start Over button clicked')
    reset()
    navigate('/step/1')
  }

  const handleGenerateReport = async () => {
    console.log('🚀 Generate Report button clicked!')
    console.log('📊 Wizard data:', data)
    
    setIsGenerating(true)
    setError('')
    
    try {
      // Step 1: Log form data (silent operation)
      console.log('📝 Step 1: Logging form data...')
      await logFormData(data)
      console.log('✅ Step 1 complete: Form data logged')
      
      // Step 2: Get use cases from LLM (returns complete UseCaseData)
      console.log('🤖 Step 2: Fetching use cases from LLM...')
      setStatus('fetching-use-cases')
      const useCaseData = await getUseCases(data)
      console.log('✅ Step 2 complete: Use cases received:', useCaseData)
      
      // Step 3: Generate report PDF
      console.log('📄 Step 3: Generating PDF report...')
      setStatus('generating-report')
      const pdfBlob = await generateReport(useCaseData)
      console.log('✅ Step 3 complete: PDF blob received, size:', pdfBlob.size, 'bytes')
      
      // Step 4: Download PDF
      const filename = `${data.contact.company || 'Company'}_UseCase_Report.pdf`
      console.log('💾 Step 4: Downloading PDF as:', filename)
      downloadBlob(pdfBlob, filename)
      console.log('✅ All steps complete!')
      
      setStatus('complete')
    } catch (err) {
      console.error('❌ Error generating report:', err)
      setStatus('error')
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setIsGenerating(false)
      console.log('🏁 handleGenerateReport finished')
    }
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'fetching-use-cases':
        return { text: 'Analyzing your responses and identifying relevant use cases...', color: 'text-blue-600' }
      case 'generating-report':
        return { text: 'Generating your personalized AI readiness report...', color: 'text-purple-600' }
      case 'complete':
        return { text: '✓ Report generated successfully! Your download should begin automatically.', color: 'text-green-600' }
      case 'error':
        return { text: `✗ Error: ${error}`, color: 'text-red-600' }
      default:
        return null
    }
  }

  const statusMessage = getStatusMessage()

  return (
    <div>
      <WizardHeading
        title="Your responses are ready to submit"
        description="Click below to generate your bespoke AI readiness report."
      />
      <div className="rounded-2xl bg-winwaiv-teal-light/60 p-6">
        <p className="text-slate-700">
          Thanks, {data.contact.name || 'there'}! When you run the final step we'll send your report to{' '}
          <span className="font-semibold text-winwaiv-teal">{data.contact.email || 'your email'}.</span>
        </p>
        
        {statusMessage && (
          <div className={`mt-4 rounded-lg bg-white/80 p-4 ${statusMessage.color}`}>
            <div className="flex items-center gap-3">
              {isGenerating && (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              <p className="font-medium">{statusMessage.text}</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-6 flex gap-4">
        <button
          type="button"
          onClick={handleStartOver}
          className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isGenerating}
        >
          Start Over
        </button>
        <button
          type="button"
          onClick={handleGenerateReport}
          className="rounded-full bg-winwaiv-teal px-6 py-3 text-sm font-semibold text-white hover:bg-winwaiv-teal/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Processing...
            </>
          ) : (
            <>Generate Report →</>
          )}
        </button>
      </div>
    </div>
  )
}
