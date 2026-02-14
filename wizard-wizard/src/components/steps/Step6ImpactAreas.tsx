import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { IMPACT_AREAS } from '../../lib/questions'
import { ChipSelect } from '../common/ChipSelect'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useWizardStore } from '../../store/wizardStore'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  impactAreas: z
    .array(z.string())
    .min(1, 'Select at least one area'),
})

export function Step6ImpactAreas() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { impactAreas: data.impactAreas },
    mode: 'onChange',
  })
  const current = watch('impactAreas')

  const toggleArea = (area: string) => {
    const next = current.includes(area)
      ? current.filter((item) => item !== area)
      : [...current, area]
    setValue('impactAreas', next, { shouldValidate: true })
  }

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('impactAreas', values.impactAreas)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Which areas would benefit most from AI?"
        description="Select all departments or functions where automation or intelligence could move the needle."
      />
      <div className="grid grid-cols-2 gap-3">
        {IMPACT_AREAS.map((area) => (
          <ChipSelect key={area} label={area} active={current.includes(area)} onClick={() => toggleArea(area)} />
        ))}
      </div>
      {errors.impactAreas && <p className="mt-2 text-sm text-red-500">{errors.impactAreas.message}</p>}
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} />
    </form>
  )
}
