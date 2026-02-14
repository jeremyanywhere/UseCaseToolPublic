import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useWizardStore } from '../../store/wizardStore'
import { useOutletContext } from 'react-router-dom'
import type { WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email'),
  company: z.string().min(2, 'Company name is required'),
})

export function Step1Contact() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: data.contact,
  })

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateData('contact', values)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Let's start with the basics."
        description="We’ll use this info to personalize your report."
      />
      <div className="space-y-5">
        {['name', 'email', 'company'].map((field) => (
          <div key={field} className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              {field === 'name'
                ? 'Your name'
                : field === 'email'
                ? 'Email address'
                : 'Company name'}
            </label>
            <input
              {...register(field as 'name' | 'email' | 'company')}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-base shadow-input focus:border-winwaiv-teal focus:outline-none"
            />
            {errors[field as 'name' | 'email' | 'company'] && (
              <p className="text-sm text-red-500">{errors[field as 'name' | 'email' | 'company']?.message as string}</p>
            )}
          </div>
        ))}
      </div>
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} disableBack />
    </form>
  )
}
