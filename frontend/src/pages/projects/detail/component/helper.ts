import { AllocationPlanStatus } from "@/consts/allocation"

export const getColor = (status: string) => {
  switch (status) {
    case AllocationPlanStatus.ACTIVE:
      return '#389e0d'
    case AllocationPlanStatus.REJECT:
      return '#cf1322'
    case AllocationPlanStatus.DRAFT:
      return '#8c8c8c'
    case AllocationPlanStatus.SUBMITTED:
      return '#d4b106'
    default:
      return ""
  }
}
