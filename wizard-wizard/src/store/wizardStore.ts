import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SubmissionResult, WizardData } from '../types/wizard'

const defaultData: WizardData = {
  contact: { name: '', email: '', company: '' },
  teamProfile: { headcount: 'NOT USED', role: 'NOT USED', region: 'NOT USED' },
  bottlenecks: '',
  priorities: [],
  aiMaturity: '',
  impactAreas: [],
  blockers: '',
}

interface WizardStoreState {
  data: WizardData
  step: number
  submission: SubmissionResult | null
  goToStep: (step: number) => void
  updateData: <K extends keyof WizardData>(key: K, value: WizardData[K]) => void
  setSubmission: (result: SubmissionResult | null) => void
  reset: () => void
}

export const useWizardStore = create<WizardStoreState>()(
  persist(
    (set) => ({
      data: defaultData,
      step: 1,
       submission: null,
      goToStep: (step) => set({ step }),
      updateData: (key, value) =>
        set((state) => ({
          data: {
            ...state.data,
            [key]: value,
          },
        })),
      setSubmission: (result) => set({ submission: result }),
      reset: () => set({ data: defaultData, step: 1, submission: null }),
    }),
    {
      name: 'wizard-data',
      partialize: (state) => ({ data: state.data, submission: state.submission }),
    }
  )
)
