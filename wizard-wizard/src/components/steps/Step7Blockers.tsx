import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWizardStore } from '../../store/wizardStore'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  blockers: z.string().min(10, 'Let us know what’s getting in the way'),
})

export function Step7Blockers() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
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
    updateData('blockers', values.blockers)
    await new Promise((resolve) => setTimeout(resolve, 600))
    handleNav(1)
  }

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
        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base shadow-input focus:border-winwaiv-teal focus:outline-none"
        placeholder="e.g., We don’t have internal expertise, competing priorities, limited budget, etc."
      />
      {errors.blockers && <p className="mt-2 text-sm text-red-500">{errors.blockers.message}</p>}
      <WizardButtons
        onBack={() => handleNav(-1)}
        isFinal
        canContinue={isValid}
        loading={isSubmitting}
      />
    </form>
  )
}
