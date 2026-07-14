export const USER_SALT_PASSWORD = 10;
export const MORE_THAN_HALF_WORK = 11;
export const ONE_AND_A_HALF_WORK = 33;
export const MAX_OFF_DAYS_IN_YEAR = 12;

export const IgnoreAccount = [
  'admin', 'hrm'
]

export const IgnoreDepartment = [
  'ADMIN'
]

export enum UserRoles {
  ADMIN = 1,
  MANAGER = 2,
  PM = 3,
  MEMBER = 4,
}

export enum UserRoleInProject {
  PM = 'PM',
  MEMBER = 'MEMBER',
}

export enum UserCompany {
  GDS = 'GDS',
  LQA = 'LQA',
  LTS = 'LTS',
  LA = 'LA',
}

export enum UserDepartment {
  DEV = 'DEV',
  TEST = 'TEST',
  HR = 'HR',
  FA = 'F&A',
  MARKETING = 'MARKETING',
  SALES = 'SALES',
  ANNO = 'ANNO',
  COMMON = 'COMMON',
  LA = 'LA',
  BOD = 'BOD',
  IC = 'IC',
  PQA = 'PQA',
}

export enum UserPosition {
  LOTUS_ACADEMY = 'LOTUS_ACADEMY',
  SUB_LEADER = 'SUB LEADER',
  POLICY_LD = 'POLICY_L&D',
  ANNOTATOR = 'ANNOTATOR',
  DEVELOPER = 'DEVELOPER',
  MARKETING = 'MARKETING',
  MANAGER = 'MANAGER',
  FINANCE = 'FINANCE',
  LEADER = 'LEADER',
  TESTER = 'TESTER',
  SALES = 'SALES',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  CTO = 'CTO',
  COO = 'COO',
  CEO = 'CEO',
  BA = 'BA',
  IC = 'IC',
  HR = 'HR',
  IT = 'IT',
}

export enum UserStatus {
  COLLABORATORS = 'COLLABORATORS',
  PROBATIONARY = 'PROBATIONARY',
  OFFICIAL = 'OFFICIAL',
}

export enum UserContract {
  HDCT_2_NAM = 'HDCT_2_NAM',
  HDCT_1_NAM = 'HDCT_1_NAM',
  HDKXDTH = 'HDKXDTH',
  HDTV = 'HDTV',
  CTV = 'CTV',
}

export enum UserGender {
  Female = 'FEMALE',
  Male = 'MALE',
  Unknown = 'UNKNOWN',
}

export enum UserLevel {
  SUB_LEADER = 'SUB_LEADER',
  MANAGER = 'MANAGER',
  LEADER = 'LEADER',
  STAFF = 'STAFF',
  CTO = 'CTO',
  CEO = 'CEO',
}

export enum UserError {
  IS_ACTIVE_OR_NOT_FOUND_USER = 1,
  INVALID_PASSWORD = 2,
}

export const UserIgnores = [
  { userName: 'xuan' },
  { userName: 'hai' },
  { userName: 'khanhnd' },
]

export enum UserLevels {
  CTV = 'CTV',
  STAFF = 'Nhân viên',
  EXPERT = 'Chuyên viên',
  LEADER = 'Trưởng nhóm',
  MANAGER = 'Trưởng phòng',
  CEO = 'Giám đốc',
}

export enum Teams {
  ANNO = 'Anno',
  BOD = 'BOD',
  DEV = 'DEV',
  BA = 'BA',
  'UI/UX' = 'UI/UX',
  FINANCE = 'Finance',
  ADMIN = 'Admin',
  RECRUIT = 'Tuyển dụng',
  IC = 'IC',
  HR = 'HR',
  SALES = 'Sales',
  TUTORS = 'Trợ giảng',
  MARKETING = 'Marketing',
  AUTOMATION = 'Automation',
  MANUAL = 'Manual',
  AVN = 'AVN',
  COMMON = 'Common',
  PQA = 'PQA',
}

export const UserTeams = [
  {
    dept: 'ANNO',
    team: [
      { name: Teams.ANNO },
    ]
  },
  {
    dept: 'BOD',
    team: [
      { name: Teams.BOD },
    ]
  },
  {
    dept: 'DEV',
    team: [
      { name: Teams.DEV },
      { name: Teams.BA },
      { name: Teams["UI/UX"] },
    ]
  },
  {
    dept: 'F&A',
    team: [
      { name: Teams.FINANCE },
      { name: Teams.ADMIN },
    ]
  },
  {
    dept: 'HR',
    team: [
      { name: Teams.RECRUIT },
      { name: Teams.IC },
      { name: Teams.HR },
    ]
  },
  {
    dept: 'LA',
    team: [
      { name: Teams.SALES },
      { name: Teams.MARKETING },
      { name: Teams.TUTORS },
    ]
  },
  {
    dept: 'Marketing',
    team: [
      { name: Teams.MARKETING },
    ]
  },
  {
    dept: 'Test',
    team: [
      { name: Teams.AUTOMATION },
      { name: Teams.MANUAL },
      { name: Teams.AVN },
    ]
  },
  {
    dept: 'Common',
    team: [
      { name: Teams.COMMON },
    ]
  },
  {
    dept: 'Sales',
    team: [
      { name: Teams.SALES },
    ]
  },
  {
    dept: 'PQA',
    team: [
      { name: Teams.PQA },
    ]
  },
]

export enum ChiefLotus {
  CEO = 'Giám đốc điều hành',
  CTO = 'Giám đốc công nghệ',
  HRD = 'Giám đốc nhân sự',
}

export const listPositions = [
  {
    department: "ANNO",
    data: [
      {
        team: Teams.ANNO,
        position: "xử lý dữ liệu",
      },
    ],
  },
  {
    department: "DEV",
    data: [
      {
        team: Teams.DEV,
        position: "phát triển phần mềm",
      },
      {
        team: Teams.BA,
        position: "phân tích nghiệp vụ",
      },
      {
        team: Teams["UI/UX"],
        position: "thiết kế UI/UX",
      },
    ],
  },
  {
    department: "F&A",
    data: [
      {
        team: Teams.FINANCE,
        position: "kế toán | Hành chính - Kế toán",
      },
      {
        team: Teams.ADMIN,
        position: "hành chính (IT) | Hành chính - Kế toán",
      },
    ],
  },
  {
    department: "HR",
    data: [
      {
        team: Teams.RECRUIT,
        position: "tuyển dụng",
      },
      {
        team: Teams.IC,
        position: "truyền thông nội bộ",
      },
      {
        team: Teams.HR,
        position: "nhân sự | chính sách và đào tạo nội bộ",
      },
    ],
  },
  {
    department: "LA",
    data: [
      {
        team: Teams.SALES,
        position: "kinh doanh",
      },
      {
        team: Teams.MARKETING,
        position: "marketing",
      },
      {
        team: Teams.TUTORS,
        position: "trợ giảng",
      },
    ],
  },
  {
    department: "MARKETING",
    data: [
      {
        team: Teams.MARKETING,
        position: "marketing",
      },
    ],
  },
  {
    department: "SALES",
    data: [
      {
        team: Teams.SALES,
        position: "kinh doanh",
      },
    ],
  },
  {
    department: "TEST",
    data: [
      {
        team: Teams.AUTOMATION,
        position: "kiểm thử phần mềm",
      },
      {
        team: Teams.AVN,
        position: "kiểm thử phần mềm",
      },
      {
        team: Teams.MANUAL,
        position: "kiểm thử phần mềm",
      },
    ],
  },
  {
    department: "COMMON",
    data: [
      {
        team: Teams.COMMON,
        position: "common",
      },
    ],
  },
  {
    department: "PQA",
    data: [
      {
        team: Teams.PQA,
        position: "quản lý chất lượng quy trình",
      },
    ],
  },
]

export enum UserHistoryTypes {
  INFORMATION = 'INFORMATION',
  RESET_USER_OFF_DAY_OFF_OT_DAY = 'RESET_USER_OFF_DAY_OFF_OT_DAY',
  PLUS_OFF_DAYS = 'PLUS_OFF_DAYS',
  BACKUP_OFF_DAYS_OFF_OT_DAYS = 'BACKUP_OFF_DAYS_OFF_OT_DAYS',
  PLUS_OFF_DAYS_EVERY_MONTH = 'PLUS_OFF_DAYS_EVERY_MONTH',
  RESERVE_OFF_DAYS_OFF_OT_DAYS = 'RESERVE_OFF_DAYS_OFF_OT_DAYS',
  BANNED = 'BANNED',
  CREATED = 'CREATED',
}

export enum TypeReserveOffDay {
  ALL = 'ALL',
  OFF_DAY = 'OFF_DAY',
  OFF_OT_DAY = 'OFF_OT_DAY'
}

export enum UserMaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED'
}

export const TypeUser = {
  OFFICIAL_STAFF: 'Nhân viên chính thức',
  PROBATIONARY_STAFF: 'Nhân viên thử việc',
  COLLABORATORS: 'Cộng tác viên',
}

export const IgnoreEmail = [
  'xuan@ltsgroup.tech',
  'hai@ltsgroup.tech',
  'khanhnd@ltsgroup.tech'
]

export const UserInfoProperties = [
  "currentAddress",
  "addressOfHouseholdBook",
  "personalEmail",
  "maritalStatus",
  "nationality",
  "nation",
  "citizenIdentification",
  "dateOfIssue",
  "placeOfIssue",
  "family",
  "bankAccountNumber",
  "bank",
  "taxCode",
  "socialInsuranceCode",
  "socialInsuranceBook",
  "qualification",
  "specialized",
  "schoolName",
  "graduationYear",
  "seniority",
  // "certificates",
  "contactPerson",
]

const userMaritalStatus = {
  single:"SINGLE",
  married:"MARRIED"
}

export const UserStandards = {
  Intern: "Intern",
  Fresher: "Fresher",
  Junior: "Junior",
  Middle: "Middle",
  Senior: "Senior"
}

export const RateByRank = {
  Intern: 0,
  Fresher: 0.5,
  Junior: 0.7,
  Middle: 1,
  Senior: 1.5
}