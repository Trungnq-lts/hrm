export const TypeUser = {
    OFFICIAL_STAFF: 'Nhân viên chính thức',
    PROBATIONARY_STAFF: 'Nhân viên thử việc',
    COLLABORATORS: 'Cộng tác viên',
    NONE_CONTRACT: 'Chưa có hợp đồng'
  }

export const IgnoreEmail = [
  'xuan@ltsgroup.tech',
  'hai@ltsgroup.tech',
  'khanhnd@ltsgroup.tech'
]

export const TypeBackup= {
  ALL_USER: 'ALL_USER',
  ONE_USER: 'ONE_USER',
}
export const AccountAdmin = 'admin'

export const TypeReserveOffDay= [
  { label: 'Nghỉ phép và nghỉ bù OT', value: 'ALL' },
  { label: 'Nghỉ phép', value: 'OFF_DAY' },
  { label: 'Nghỉ bù OT', value: 'OFF_OT_DAY' },
]

export const UserStandards = [
  { label: 'Intern', value: 'Intern' },
  { label: 'Fresher', value: 'Fresher' },
  { label: 'Junior', value: 'Junior' },
  { label: 'Middle', value: 'Middle' },
  { label: 'Senior', value: 'Senior' },
]

export enum UserMaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED'
}

export const UserMaritalStatusSelect = [
  { label: 'Độc thân', value: UserMaritalStatus.SINGLE },
  { label: 'Đã có gia đình', value: UserMaritalStatus.MARRIED },
]

export enum UserRelations {
  WIFE = 'WIFE',
  HUSBAND = 'HUSBAND',
  CHILD = 'CHILD'
}

export const UserRelationsSelect = [
  { label: 'Vợ', value: UserRelations.WIFE },
  { label: 'Chồng', value: UserRelations.HUSBAND },
  { label: 'Con cái', value: UserRelations.CHILD },
]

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
  PQA = 'PQA'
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

export enum UserGender {
  Female = 'FEMALE',
  Male = 'MALE',
  Unknown = 'UNKNOWN',
}
