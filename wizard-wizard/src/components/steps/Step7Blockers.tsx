import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'
import { logFormData, getUseCases, generateReport, downloadBlob } from '../../lib/api'
import { useState } from 'react'

const schema = z.object({
  blockers: z.string().min(10, 'Let us know what\'s getting in the way'),
})

type GenerationStatus = 'idle' | 'logging' | 'generating-use-cases' | 'generating-pdf' | 'complete' | 'error'

export function Step7Blockers() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>('idle')
  const [error, setError] = useState<string>('')
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { blockers: data.blockers },
    mode: 'onChange',
  })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    // Save the blockers data first
    updateData('blockers', values.blockers)
    
    // Start the report generation process
    console.log('🚀 Starting report generation process...')
    setError('')
    
    try {
      // Step 1: Log form data
      console.log('📝 Step 1: Logging form data...')
      setGenerationStatus('logging')
      await logFormData(data)
      console.log('✅ Step 1 complete')
      
      // Step 2: Get use cases from LLM
      console.log('🤖 Step 2: Fetching use cases from LLM...')
      setGenerationStatus('generating-use-cases')
      const useCaseData = await getUseCases(data)
      console.log('✅ Step 2 complete:', useCaseData)
      
      // Step 3: Generate PDF report
      console.log('📄 Step 3: Generating PDF report...')
      setGenerationStatus('generating-pdf')
      const pdfBlob = await generateReport(useCaseData)
      console.log('✅ Step 3 complete, PDF size:', pdfBlob.size, 'bytes')
      
      // Step 4: Download PDF
      const filename = `${data.contact.company || 'Company'}_UseCase_Report.pdf`
      console.log('💾 Downloading PDF as:', filename)
      downloadBlob(pdfBlob, filename)
      
      setGenerationStatus('complete')
      console.log('✅ All steps complete!')
      
      // Show success message briefly before allowing user to continue
      await new Promise((resolve) => setTimeout(resolve, 2000))
      
    } catch (err) {
      console.error('❌ Error generating report:', err)
      setGenerationStatus('error')
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    }
  }

  const getStatusMessage = () => {
    switch (generationStatus) {
      case 'logging':
        return { text: 'Saving your responses...', color: 'text-blue-600' }
      case 'generating-use-cases':
        return { text: 'Analyzing your responses and identifying relevant use cases...', color: 'text-purple-600' }
      case 'generating-pdf':
        return { text: 'Generating your personalized AI readiness report...', color: 'text-indigo-600' }
      case 'complete':
        return { text: '✓ Report generated successfully! Your download should begin automatically.', color: 'text-green-600' }
      case 'error':
        return { text: `✗ Error: ${error}`, color: 'text-red-600' }
      default:
        return null
    }
  }

  const statusMessage = getStatusMessage()
  const isGenerating = ['logging', 'generating-use-cases', 'generating-pdf'].includes(generationStatus)

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="What is holding you back from adopting AI?"
        description="There are no wrong answers. Tell us candidly so we can recommend next steps that meet you where you are."
        helper="Press Enter to continue · Be as specific as you can"
      />
      <textarea
        {...register('blockers')}
        rows={5}
        className="w-full rounded-xl border border-slate-200 px-4 py-2 text-base shadow-input focus:border-winwaiv-teal focus:outline-none"
        placeholder="e.g., We don't have internal expertise, competing priorities, limited budget, etc."
        disabled={isGenerating}
      />
      {errors.blockers && <p className="mt-2 text-sm text-red-500">{errors.blockers.message}</p>}
      
      {statusMessage && (
        <div className={`mt-4 rounded-lg bg-white/80 p-4 ${statusMessage.color} border border-current/20`}>
          <div className="flex items-center gap-3">
            {isGenerating && (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            <p className="font-medium">{statusMessage.text}</p>
          </div>
        </div>
      )}
      
      <WizardButtons
        onBack={() => handleNav(-1)}
        isFinal
        canContinue={isValid && !isGenerating}
        loading={isSubmitting || isGenerating}
        disableBack={isGenerating}
      />
    </form>
  )
}
