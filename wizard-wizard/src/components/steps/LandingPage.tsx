import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWizardStore } from '../../store/wizardStore'
import { useNavigate } from 'react-router-dom'
import logo from '../../official_logo_transparent.png'

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email'),
  company: z.string().min(2, 'Company name is required'),
})

export function LandingPage() {
  const { data, updateData, goToStep } = useWizardStore()
  const navigate = useNavigate()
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
    goToStep(1)
    navigate('/step/1')
  }

  return (
    <div className="min-h-screen bg-[#ECFAFC] text-winwaiv-gray">
      {/* Logo */}
      <img
        src={logo}
        alt="Winwaiv logo"
        className="absolute left-4 top-4 h-12 w-auto object-contain"
      />

      {/* Main Content */}
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-20">
        {/* Heading Section */}
        <div className="mb-12 text-center">
          <h1 className="mb-6 text-5xl font-bold leading-tight text-winwaiv-gray">
            Where can AI Impact your business?
          </h1>
          <p className="mx-auto max-w-2xl text-xl leading-relaxed text-slate-600">
            Most SMBs understand the impact that AI can have on their business, but they are stuck on how to start. 
            Answer a few focused questions and receive an AI Opportunity Report tailored to your business.
          </p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md">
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
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-base shadow-md transition-all focus:border-winwaiv-teal focus:outline-none focus:ring-2 focus:ring-winwaiv-teal/20"
                />
                {errors[field as 'name' | 'email' | 'company'] && (
                  <p className="text-sm text-red-500">
                    {errors[field as 'name' | 'email' | 'company']?.message as string}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <button
            type="submit"
            disabled={!isValid}
            className="mt-8 w-full rounded-lg bg-winwaiv-teal px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:bg-winwaiv-teal/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-winwaiv-teal"
          >
            See your AI Opportunities
          </button>
        </form>
      </div>
    </div>
  )
}
