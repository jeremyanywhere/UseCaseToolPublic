import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { EXPERTISE_OPTIONS } from '../../lib/questions'
import { ChipSelect } from '../common/ChipSelect'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  priorities: z
    .array(z.string())
    .min(1, 'Select at least one priority')
    .max(3, 'Select up to three priorities'),
})

export function Step4Priorities() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { priorities: data.priorities },
    mode: 'onChange',
  })
  const current = watch('priorities')

  const togglePriority = (option: string) => {
    let next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option]
    if (next.length > 3) {
      next = next.slice(1)
    }
    setValue('priorities', next, { shouldValidate: true })
  }

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('priorities', values.priorities)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="What matters most to you right now?"
        description="Select up to three priorities so we can focus your report."
      />
      <div className="grid grid-cols-2 gap-4">
        {EXPERTISE_OPTIONS.map((option) => (
          <ChipSelect
            key={option}
            label={option}
            active={current.includes(option)}
            onClick={() => togglePriority(option)}
          />
        ))}
      </div>
      {errors.priorities && <p className="mt-2 text-sm text-red-500">{errors.priorities.message}</p>}
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} />
    </form>
  )
}
