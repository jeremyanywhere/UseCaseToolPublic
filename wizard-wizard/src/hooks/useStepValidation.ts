import { useFormContext } from 'react-hook-form'

export const useStepValidation = () => {
  const {
    formState: { isValid, isSubmitting },
  } = useFormContext()

  return {
    canContinue: isValid && !isSubmitting,
    isSubmitting,
  }
}
