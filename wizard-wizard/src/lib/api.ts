import type { WizardData } from '../types/wizard'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Backend UseCaseData structure (flat format with all use case fields)
export interface UseCaseData {
  customer: string
  uc1_name: string
  uc1_problem: string
  uc1_how_helps: string
  uc1_potential_impact: string
  uc1_tip: string
  uc2_name: string
  uc2_problem: string
  uc2_how_helps: string
  uc2_potential_impact: string
  uc2_tip: string
  uc3_name: string
  uc3_problem: string
  uc3_how_helps: string
  uc3_potential_impact: string
  uc3_tip: string
}

/**
 * Log form data to the server (silent operation)
 */
export async function logFormData(data: WizardData): Promise<void> {
  console.log('🔗 API: Calling log_form endpoint:', `${API_BASE_URL}/log_form`)
  console.log('📤 API: Sending data:', data)
  
  const response = await fetch(`${API_BASE_URL}/log_form`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  console.log('📥 API: log_form response status:', response.status, response.statusText)

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ API: log_form failed:', errorText)
    throw new Error(`Failed to log form data: ${response.statusText}`)
  }
  
  const result = await response.json()
  console.log('✅ API: log_form success:', result)
}

/**
 * Get use cases from the server via LLM
 * Returns a UseCaseData object with all three use cases
 */
export async function getUseCases(data: WizardData): Promise<UseCaseData> {
  console.log('🔗 API: Calling get_use_cases endpoint:', `${API_BASE_URL}/get_use_cases`)
  console.log('📤 API: Sending data:', data)
  
  const response = await fetch(`${API_BASE_URL}/get_use_cases`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  console.log('📥 API: get_use_cases response status:', response.status, response.statusText)

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ API: get_use_cases failed:', errorText)
    throw new Error(`Failed to get use cases: ${response.statusText}`)
  }

  const result: UseCaseData = await response.json()
  console.log('✅ API: get_use_cases success:', result)
  return result
}

/**
 * Generate report PDF from use case data
 */
export async function generateReport(useCaseData: UseCaseData): Promise<Blob> {
  console.log('🔗 API: Calling generate_report endpoint:', `${API_BASE_URL}/generate_report`)
  console.log('📤 API: Sending use case data:', useCaseData)
  
  const response = await fetch(`${API_BASE_URL}/generate_report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(useCaseData),
  })

  console.log('📥 API: generate_report response status:', response.status, response.statusText)
  const contentType = response.headers.get('content-type')
  console.log('📄 API: generate_report content-type:', contentType)

  if (!response.ok) {
    const errorText = await response.text()
    console.error('❌ API: generate_report failed:', errorText)
    throw new Error(`Failed to generate report: ${response.statusText}`)
  }

  // The backend returns a PDF directly
  if (contentType?.includes('application/pdf')) {
    const blob = await response.blob()
    console.log('✅ API: generate_report success, PDF size:', blob.size, 'bytes')
    return blob
  }
  
  console.error('❌ API: Invalid content type, expected PDF but got:', contentType)
  throw new Error('Invalid response format from generate_report - expected PDF')
}

/**
 * Download a blob as a file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
