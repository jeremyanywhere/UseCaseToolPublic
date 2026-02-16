export type TeamHeadcount = '1-10' | '11-50' | '51-200' | '200+';

export interface ContactInfo {
  name: string
  email: string
  company: string
}

export interface TeamProfile {
  headcount: TeamHeadcount | '' | 'NOT USED'
  role: string
  region: string
}

export type AiMaturityLevel =
  | 'exploring'
  | 'emergent'
  | 'established'
  | 'embedded'
  | 'evolved'

export interface WizardData {
  contact: ContactInfo
  teamProfile: TeamProfile
  bottlenecks: string
  priorities: string[]
  aiMaturity: AiMaturityLevel | ''
  impactAreas: string[]
  blockers: string
}

export interface SubmissionResult {
  documentUrl?: string
  documentId?: string
  filename?: string
  pdfUrl?: string
}

export interface WizardOutletContext {
  currentStep: number
  handleNav: (delta: number) => void
}
