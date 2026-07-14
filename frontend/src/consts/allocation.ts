export const ListAllocationStatus = [
  {
    value:"UNBILL",
    text:"Unbill",
    status:"unbill",
  },
  {
    value:"UNALLOCATION",
    text:"Unallocation",
    status:"unallocation",
  },
  {
    value:"ALL",
    text:"All",
    status:"all",
  },
]

export enum AllocationStatus {
  UNALLOCATION = "UNALLOCATION",
  ALLOCATION = "ALLOCATION",
  UNBILL = "UNBILL",
  All = 'ALL'
}

export enum AllocationPlanStatus{
  DRAFT = "DRAFT",
  SUBMITTED = "SUBMITTED",
  REJECT = "REJECT",
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE"
}
