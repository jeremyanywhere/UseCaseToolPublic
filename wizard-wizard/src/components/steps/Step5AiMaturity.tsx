import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { AI_MATURITY } from '../../lib/questions'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useWizardStore } from '../../store/wizardStore'
import { useOutletContext } from 'react-router-dom'
import type { AiMaturityLevel, WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  aiMaturity: z.string().min(1, 'Select a maturity level'),
})

export function Step5AiMaturity() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  
  // Find the initial slider index based on existing data
  const initialIndex = data.aiMaturity
    ? AI_MATURITY.findIndex(m => m.value === data.aiMaturity)
    : 0
  
  const [sliderIndex, setSliderIndex] = useState(initialIndex >= 0 ? initialIndex : 0)
  
  const {
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { aiMaturity: data.aiMaturity || AI_MATURITY[0].value },
    mode: 'onChange',
  })

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.value)
    setSliderIndex(index)
    setValue('aiMaturity', AI_MATURITY[index].value, { shouldValidate: true })
  }

  const currentMaturity = AI_MATURITY[sliderIndex]

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('aiMaturity', values.aiMaturity as AiMaturityLevel)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Where is your organization with AI today?"
        description="Use the slider to select the option that best describes how AI is currently used across your teams."
      />
      
      <div className="space-y-8">
        {/* Slider */}
        <div className="space-y-6">
          <input
            type="range"
            min="0"
            max="4"
            value={sliderIndex}
            onChange={handleSliderChange}
            className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            style={{
              background: `linear-gradient(to right, #43A0B3 0%, #43A0B3 ${(sliderIndex / 4) * 100}%, #e2e8f0 ${(sliderIndex / 4) * 100}%, #e2e8f0 100%)`
            }}
          />
          
          {/* Slider Labels - Maturity Names */}
          <div className="relative h-10">
            {AI_MATURITY.map((maturity, index) => (
              <span
                key={maturity.value}
                className={`absolute whitespace-nowrap ${index === sliderIndex ? 'text-sm font-semibold text-winwaiv-teal' : 'text-xs text-slate-500'}`}
                style={{
                  left: `${(index / (AI_MATURITY.length - 1)) * 100}%`,
                  transform: 'translateX(-50%)'
                }}
              >
                {maturity.label}
              </span>
            ))}
          </div>
        </div>

        {/* Current Selection Description */}
        <div className="rounded-xl bg-winwaiv-teal/10 border border-winwaiv-teal/20 p-6">
          <p className="text-base text-slate-700 text-center">
            {currentMaturity.text}
          </p>
        </div>
      </div>
      
      {errors.aiMaturity && <p className="mt-2 text-sm text-red-500">{errors.aiMaturity.message}</p>}
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} />
    </form>
  )
}
