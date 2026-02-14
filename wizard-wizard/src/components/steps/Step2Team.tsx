import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { WizardHeading } from '../common/WizardHeading'
import { WizardButtons } from '../common/WizardButtons'
import { useWizardStore } from '../../store/wizardStore'
import { useOutletContext } from 'react-router-dom'
import { HEADCOUNT_OPTIONS } from '../../lib/questions'
import type { TeamProfile, WizardOutletContext } from '../../types/wizard'

const schema = z.object({
  headcount: z.enum(HEADCOUNT_OPTIONS as unknown as [string, ...string[]]).refine(
    (val) => HEADCOUNT_OPTIONS.includes(val as (typeof HEADCOUNT_OPTIONS)[number]),
    'Select a team size'
  ),
  role: z.string().min(2, 'Role is required'),
  region: z.string().min(2, 'Region is required'),
})
type FormValues = z.infer<typeof schema>

export function Step2Team() {
  const { data, updateData } = useWizardStore()
  const { handleNav } = useOutletContext<WizardOutletContext>()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      headcount: (data.teamProfile.headcount || undefined) as FormValues['headcount'] | undefined,
      role: data.teamProfile.role,
      region: data.teamProfile.region,
    },
  })
  const selectedHeadcount = watch('headcount')

  const onSubmit = (values: FormValues) => {
    updateData('teamProfile', values as TeamProfile)
    handleNav(1)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <WizardHeading
        title="Tell us about your team."
        description="This helps us tailor recommendations to your organization’s size and structure."
      />
      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase text-slate-500">Team size</label>
          <div className="grid grid-cols-2 gap-3">
            {HEADCOUNT_OPTIONS.map((option) => (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  selectedHeadcount === option
                    ? 'border-winwaiv-teal bg-winwaiv-teal/10 text-winwaiv-teal'
                    : 'border-slate-200 text-slate-600 hover:border-winwaiv-teal'
                }`}
              >
                <input
                  type="radio"
                  value={option}
                  className="h-4 w-4 accent-winwaiv-teal"
                  {...register('headcount')}
                  onChange={() => setValue('headcount', option, { shouldValidate: true })}
                />
                <span>{option} teammates</span>
              </label>
            ))}
          </div>
          {errors.headcount && <p className="text-sm text-red-500">{errors.headcount.message}</p>}
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500">Your role</label>
          <input
            {...register('role')}
            className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2.5"
          />
          {errors.role && <p className="text-sm text-red-500">{errors.role.message}</p>}
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500">Region</label>
          <input
            {...register('region')}
            className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2.5"
          />
          {errors.region && <p className="text-sm text-red-500">{errors.region.message}</p>}
        </div>
      </div>
      <WizardButtons onBack={() => handleNav(-1)} canContinue={isValid} />
    </form>
  )
}
