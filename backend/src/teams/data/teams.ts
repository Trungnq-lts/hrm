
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
]