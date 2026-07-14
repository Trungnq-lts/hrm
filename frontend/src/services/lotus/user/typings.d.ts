// @ts-ignore
/* eslint-disable */

declare namespace API {
  type UserListItem = {
    id?: string;
    username?: string;
    password?: string;
    passwordBackup?: string;
    email?: string;
    isActive?: boolean;
    address?: string;
    birthday?: string;
    fullname?: string;
    phone?: string;
    note?: string;
    createAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    agencyName?: string;
    companyName?: string;
    role?: API.RoleListItem;
    userId?:
    | string
    | {
      value?: string;
      label?: string;
    };
    level?:
    | string
    | {
      value?: string;
      label?: string;
    };
    team?:
    | string
    | {
      value?: string;
      label?: string;
    };
    position?: string;
    startWorkDay?: string;
    gender?: string;
    contract?: string;
    contractId?: string;
    departmentId?:
    | string
    | {
      value?: string;
      label?: string;
    };
    status?: string;
    entryDate?: string;
    banAt?: string;
    department?: API.Department;
    flexibleTime?: boolean;
    manager?:
    | string
    | {
      value?: string;
      label?: string;
    };
    standard?:
    | string
    | {
      value?: string;
      label?: string;
    };
    personalEmail?: string;
    citizenIdentification?: string;
    dateOfIssue?: Date;
    placeOfIssue?: string;
    addressOfHouseholdBook?: string;
    currentAddress?: string;
    nationality?: string;
    nation?: string;
    religion?: string;
    maritalStatus?:
    | string
    | {
      value?: string;
      label?: string;
    };
    family?: FamilyItem[];
    bankAccountNumber?: string;
    bank?: string;
    taxCode?: string;
    socialInsuranceCode?: string;
    socialInsuranceBook?: string;
    qualification?: string;
    specialized?: string;
    schoolName?: string;
    graduationYear?: Date;
    seniority?: string;
    certificates?: CertificateItem[];
    contactPerson?: ContactPerson;
    userInformation?: string;
    endAtContrat?: Date;
    currentContract?: ContractHistory;
    userWorkingHour?:UserWorkingHour;
    startWorkingHour?: string;
    endWorkingHour?: string;
  };

  type UserIdAndName = {
    id?: string;
    username?: string;
    roleId?: string;
  }

  type UserList = {
    data?: UserListItem[];
    /** 列表的内容总数 */
    total?: number;
  };

  type UserPmSaleList = UserListItem[];

  type UserUpdateForm = {
    email?: string;
    password?: string;
    passwordBackup?: string;
    role?: {
      id?: number;
    };
    address?: string;
    birthday?: string;
    fullname?: string;
    phone?: string;
    note?: string;
    agencyName?: string;
    companyName?: string;
    userId?: string;
    department?: string;
    position?: string;
    startWorkDay?: string | null;
    contract?: string;
    contractId?: string;
    departmentId?: string;
    departments?: {};
    gender?: string;
    status?: string;
    level?: string;
    team?: string;
    entryDate?: string | null;
    banAt?: string;
    flexibleTime?: boolean;
    manager?: string;
    standard?: string;
    userInformation?: string;
    userWorkingHour?:UserWorkingHour;
    startWorkingHour?: string | null;
    endWorkingHour?: string | null;
  };

  type UserCreateForm = {
    username?: string;
    password?: string;
    passwordBackup?: string;
    email?: string;
    isActive?: boolean;
    role?: {
      id?: number;
    };
    address?: string;
    birthday?: string;
    fullname?: string;
    phone?: string;
    note?: string;
    agencyName?: string;
    companyName?: string;
    userId?: string;
    department?: string;
    position?: string;
    startWorkDay?: string;
    departmentId?: string;
    contractId?: string;
    contract?: string;
    gender?: string;
    status?: string;
    level?: string;
    team?: string;
    entryDate?: string;
    banAt?: string;
    flexibleTime?: boolean;
    manager?: string;
    standard?: string;
    userInformation?: string;
    userWorkingHour?:UserWorkingHour;
    startWorkingHour?: string | null;
    endWorkingHour?: string | null;
  };

  type UserQueryParams = {
    startWorkDay?: string;
    companyName?: string;
    department?: string;
    position?: string;
    username?: string;
    email?: string;
    isActive?: boolean;
    role?: string;
    address?: string;
    birthday?: string;
    fullname?: string;
    agencyName?: string;
    phone?: string;
    current?: number;
    pageSize?: number;
    departmentId?: string;
    gender?: string;
    departments?: API.DepartmentQueryParams;
    flexibleTime?: boolean;
    manager?: string;
    standard?: string;
    codeContract?: string;
    endAtContract?: string;
    nameContract?: string;
  };

  type UserUpdatePasswordForm = {
    oldPassword?: string;
    newPassword?: string;
  };

  type UserLinkProject = {
    id?: String;
    username?: String;
    email?: String;
    isActive?: String;
    department?: String;
    position?: String;
  };

  type UserExcelForm = {
    usersExcel?: File;
  };

  type UserDays = {
    otDays?: number;
    workDays?: number;
    normalDays?: number;
    actualDays?: number;
  };

  type UserOffDays = {
    offOTDays?: number;
    notOnTimes?: number;
    remainingDays?: number;
    offDaysInMonth?: number;
  };

  type NotificationItem = {
    userId?: string;
    title?: string;
    body?: string;
    data?: string;
    createdAt?: string;
  };

  type NotificationItemList = {
    data: NotificationItem[],
    count?: number;
    page?: number;
  };

  type BackupOffDayParam = {
    id?: string;
    startAt?: Date;
    endAt?: Date;
    dateRange?: Array;
  }
  type ReserveOffDayParam = {
    id?: string;
    expiresDate?: string;
    typeReserveOffDay?: string;
    backupData?: BackupOffDayParam;
    listUserReserve?: string[];
  }

  type FamilyItem = {
    relation?:
    | string
    | {
      value?: string;
      label?: string;
    };
    birth?: Date;
    fullName?: string;
  }

  type CertificateItem = {
    type?: string;
    name?: string;
    level?: string;
  }

  type ContactPerson = {
    fullName?: string;
    relation?: string;
    phone?: string;
    address?: string;
  }

  type UserInformation = {
    personalEmail?: string;
    citizenIdentification?: string;
    dateOfIssue?: Date;
    placeOfIssue?: string;
    addressOfHouseholdBook?: string;
    currentAddress?: string;
    nationality?: string;
    nation?: string;
    religion?: string;
    maritalStatus?: string;
    family?: FamilyItem[];
    bankAccountNumber?: string;
    bank?: string;
    taxCode?: string;
    socialInsuranceCode?: string;
    socialInsuranceBook?: string;
    qualification?: string;
    specialized?: string;
    schoolName?: string;
    graduationYear?: Date;
    seniority?: string;
    certificates?: CertificateItem[];
    contactPerson?: ContactPerson;
  }

  type UserWorkingHour = {
    startWorkingHour?: string;
    endWorkingHour?: string
  }

  type UserTurnOver = {
    date: string;
    count: number;
    leave: number;
    onboard: number;
  }

  type UserTurnOverReport = {
    dataUserByMonth: UserTurnOver[];
    dataUserByYear: UserTurnOver[];
  }

  type UserInDepartmentReport = {
    department: string;
    count: number;
    rate: number;
  }

  type UserTurnOverRateItem = {
    date: string;
    rate: number;
  }

  type UserTurnOverRateReport = {
    dataTurnOverRateByMonth: UserTurnOverRateItem[];
    dataTurnOverRateByYear: UserTurnOverRateItem[];
  }

  type EmployeeReportParam = {
    department?: string;
    period?: string
  }

  type EmployeeReportRes = {
    count: number;
    date: string;
    leave: number;
    noContractData: number;
    onboard: number;
    male: number;
    female: number;
  }

  type WarningInfo={
    id:string;
    username:string;
    emptyProperties:string[]
  }
}
