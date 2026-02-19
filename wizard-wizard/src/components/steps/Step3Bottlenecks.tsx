import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  bottlenecks: z
    .string()
    .min(40, 'Describe at least a few sentences so we understand the context'),
})

export function Step3Bottlenecks() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { bottlenecks: data.bottlenecks },
    mode: 'onChange',
  })

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('bottlenecks', values.bottlenecks)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Where does your team lose the most time?"
        description="Describe 2-3 tasks that feel manual, slow, or repetitive. The more detail, the better we can match use cases."
        helper="Press Enter to continue · Be as specific as you can"
      />
      <textarea
        {...register('bottlenecks')}
        rows={6}
        className="w-full rounded-xl border border-slate-200 px-4 py-2 text-base shadow-input focus:border-winwaiv-teal focus:outline-none"
        placeholder="e.g., Our sales team spends hours each week writing follow-up emails after prospect calls..."
      />
      {errors.bottlenecks && (
        <p className="mt-2 text-sm text-red-500">{errors.bottlenecks.message}</p>
      )}
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} disableBack />
    </form>
  )
}
