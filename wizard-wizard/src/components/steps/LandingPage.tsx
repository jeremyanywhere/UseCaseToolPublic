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

      {/* Main Content - Two Column Layout */}
      <div className="mx-auto flex min-h-screen max-w-7xl items-center px-8 py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left Column - Heading and Information */}
          <div className="flex flex-col justify-center space-y-8">
            {/* Main Heading */}
            <div>
              <h1 className="mb-6 text-3xl font-bold leading-tight text-winwaiv-gray lg:text-4xl">
                Where can AI Impact your business?
              </h1>
              <p className="text-base leading-relaxed text-slate-600 lg:text-lg">
                Most SMBs understand the impact that AI can have on their business, but they are stuck on how to start.
                Answer a few focused questions and receive an AI Opportunity Report tailored to your business.
              </p>
            </div>

            {/* Bullet Points */}
            <div className="space-y-3">
              <div className="flex items-start">
                <span className="mr-3 mt-1 text-winwaiv-teal">•</span>
                <p className="text-sm text-slate-700">
                  Inspiration for high-impact AI use cases inside your current business
                </p>
              </div>
              <div className="flex items-start">
                <span className="mr-3 mt-1 text-winwaiv-teal">•</span>
                <p className="text-sm text-slate-700">
                  Implementation tips for each of your AI Opportunities
                </p>
              </div>
              <div className="flex items-start">
                <span className="mr-3 mt-1 text-winwaiv-teal">•</span>
                <p className="text-sm text-slate-700">
                  Important considerations to avoid AI Adoption failure
                </p>
              </div>
            </div>

            {/* Horizontal Rule */}
            <hr className="border-t-2 border-slate-300" />

            {/* Company Information */}
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-winwaiv-gray lg:text-xl">
                Winwaiv | Turning AI Into Measurable Business Impact
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Winwaiv helps small and mid-sized businesses turn AI into measurable improvements in how work gets done.
                We focus on identifying high-value opportunities, prioritizing them properly, and building the skills and
                guardrails needed so AI becomes a trusted part of day-to-day operations. The result is less manual work,
                better decisions, and a team that can improve continuously as the technology evolves.
              </p>
            </div>
          </div>

          {/* Right Column - Form Card */}
          <div className="flex flex-col justify-center">
            <div className="rounded-3xl bg-white p-10 shadow-lg w-full max-w-md lg:ml-auto">
              <form onSubmit={handleSubmit(onSubmit)}>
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
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-md transition-all focus:border-winwaiv-teal focus:outline-none focus:ring-2 focus:ring-winwaiv-teal/20"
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
                  className="mt-8 w-full rounded-lg bg-winwaiv-teal px-8 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:bg-winwaiv-teal/90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-winwaiv-teal"
                >
                  See your AI Opportunities
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
