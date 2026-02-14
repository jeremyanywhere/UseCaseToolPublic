import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AI_MATURITY } from '../../lib/questions'
import { ChipSelect } from '../common/ChipSelect'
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
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { aiMaturity: data.aiMaturity },
    mode: 'onChange',
  })
  const current = watch('aiMaturity')

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('aiMaturity', values.aiMaturity as AiMaturityLevel)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Where is your organization with AI today?"
        description="Choose the option that best describes how AI is currently used across your teams."
      />
      <div className="space-y-3">
        {AI_MATURITY.map(({ value, label, text }) => (
          <ChipSelect
            key={value}
            label={`${label} · ${text}`}
            active={current === value}
            onClick={() => setValue('aiMaturity', value, { shouldValidate: true })}
          />
        ))}
      </div>
      {errors.aiMaturity && <p className="mt-2 text-sm text-red-500">{errors.aiMaturity.message}</p>}
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} />
    </form>
  )
}
