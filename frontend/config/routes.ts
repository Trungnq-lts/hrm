import { ROUTES } from "../src/consts/route";

export default [
  {
    path: ROUTES.AUTH,
    layout: false,
    routes: [
      {
        path: ROUTES.AUTH,
        routes: [
          {
            name: 'login',
            path: ROUTES.AUTH_LOGIN,
            component: './auth/Login',
          },
        ],
      },
      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.DASHBOARD,
    name: 'dashboard',
    icon: 'Dashboard',
    component: './dashboard/Dashboard',
  },
  {
    path: ROUTES.USERS,
    name: 'user',
    icon: 'user',
    access: 'listUser',
    routes: [
      {
        path: ROUTES.USERS_LIST,
        name: 'users',
        icon: 'user',
        access: 'listUser',
        component: './users',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.USER_DETAIL}:id`,
        name: 'Detail',
        access: 'listUser',
        component: './users/detail',
      },
      {
        path: ROUTES.USER_DEPARTMENT,
        name: 'department',
        icon: 'smile',
        access: 'listDepartment',
        component: './department',
      },
      {
        path: ROUTES.USER_TEAM,
        name: 'team',
        icon: 'smile',
        access: 'listDepartment',
        component: './team',
      },
      {
        path: ROUTES.USER_CONTRACT,
        name: 'contract',
        icon: 'smile',
        access: 'listContract',
        component: './contract',
      },
      {
        path: ROUTES.USER_COMPANY,
        name: 'company',
        icon: 'smile',
        access: 'listCompany',
        component: './company',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.USER_CONTRACT}:id`,
        name: 'ContractHistory',
        access: 'listUser',
        component: './users/userContract',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.PROJECTS}:id`,
        name: 'detail',
        access: 'listProject',
        component: './projects/detail',
      },
      {
        path: ROUTES.USER_ROLE,
        name: 'role',
        icon: 'smile',
        access: 'listRole',
        component: './roles',
      },
      {
        path: ROUTES.USER_RANK,
        name: 'rank',
        icon: 'smile',
        access: 'listRank',
        component: './users/rank',
      },
      {
        //adjusting
        path: ROUTES.EMPLOYEE_REPORTS,
        name: 'EmployeeReports',
        icon: 'smile',
        access: 'employeeReports',
        component: './users/employeeReports',
      },
      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.REQUEST_LEAVE,
    name: 'requestLeave',
    icon: 'PullRequest',
    access: 'getMyRequest',
    routes: [
      {
        path: ROUTES.REQUEST_LEAVE_LIST,
        name: 'leave',
        access: 'getMyRequest',
        component: './requests/leave',
      },
      {
        path: ROUTES.REQUEST_LEAVE_REPORT_OFF_DAYS,
        name: 'off-day',
        access: 'viewReport',
        component: './reports/off-days',
      },

      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.REQUEST_OT,
    name: 'requestOT',
    icon: 'PullRequest',
    access: 'getMyRequest',
    routes: [
      {
        path: ROUTES.REQUEST_OT_LIST,
        name: 'overtime',
        access: 'getMyRequest',
        component: './requests/ot',
      },
      {
        path: ROUTES.REQUEST_OT_REPORT,
        name: 'summary-ot',
        access: 'viewReport',
        component: './reports/summary-ot',
      },
      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.CUSTOMERS,
    name: 'customer',
    access: 'listCustomer',
    icon: 'UsergroupAdd',
    routes: [
      {
        path: ROUTES.CUSTOMERS_LIST,
        name: 'management',
        access: 'listCustomer',
        component: './customer/management',
      },
      {
        path: ROUTES.CUSTOMERS_REPORT,
        name: 'reports',
        access: 'listCustomer',
        component: './reports/customers',
      },
      {
        component: './404',
      },
    ],
  },
  {
    hideInMenu: true,
    name: 'account',
    icon: 'user',
    path: ROUTES.PROFILE,
    component: './account',
  },
  {
    path: ROUTES.PROJECTS,
    name: 'projects',
    icon: 'project',
    access: 'listProject',
    routes: [
      {
        path: ROUTES.PROJECTS_LIST,
        name: 'management',
        access: 'listProject',
        component: './projects/management',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.PROJECTS}:id`,
        name: 'detail',
        access: 'listProject',
        component: './projects/detail',
      },
      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.TIMEKEEPING,
    name: 'timekeeping',
    icon: 'Calculator',
    access: 'getMyTimekeepingError',
    routes: [
      {
        path: ROUTES.TIMEKEEPING_LIST,
        name: 'management',
        access: 'timekeeping',
        component: './timekeeping/management',
      },
      {
        path: ROUTES.TIMEKEEPING_ERROR,
        name: 'timekeeping-error',
        access: 'getMyTimekeepingError',
        component: './timekeeping/management/timekeeping-error',
      },
      // {
      //   path:ROUTES.TIMEKEEPING_REQUEST,
      //   name:'timekeeping-request',
      //   access:'requestTimeKeeping',
      //   component:'./timekeeping/management/timekeeping-request',
      // },
      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.REPORTS,
    name: 'reports',
    icon: 'LineChart',
    access: 'viewReport',
    routes: [
      {
        path: ROUTES.REPORTS_ALLOCATION,
        name: 'allocation',
        access: 'listAllocation',
        component: './projects/allocation',
      },
      {
        path: ROUTES.REPORTS_RESOURCE,
        name: 'resource',
        access: 'exportExcelResourceDashboard',
        component: './reports/resource',
      },

      {
        component: './404',
      },
    ],
  },
  {
    path: ROUTES.SETTING,
    name: 'setting',
    icon: 'Setting',
    access: 'holidaySetting',
    routes: [
      {
        path: ROUTES.SETTING_HOLIDAY,
        name: 'holiday',
        icon: 'Calendar',
        access: 'holidaySetting',
        component: './holiday',
      },
    ]
  },
  {
    path: ROUTES.RECRUITMENT,
    name: 'recruitment',
    icon: 'home',
    access: 'getJobRequest',
    routes: [
      {
        path: ROUTES.RECRUITMENT_CVS,
        name: 'cv',
        access: 'listCv',
        component: './cv',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.RECRUITMENT_CVS}:id`,
        name: 'detail',
        access: 'listCv',
        component: './cv/detail',
      },
      {
        path: ROUTES.RECRUITMENT_JOB_REQUEST,
        name: 'jobRequest',
        access: 'getJobRequest',
        component: './jobRequest',
      },
      {
        path: ROUTES.RECRUITMENT_JOB_REQUESTS,
        name: 'jobs',
        access: 'getJobRequest',
        component: './job-requests',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.RECRUITMENT_JOB_REQUESTS_CANDIDATE}:id`,
        name: 'candidate',
        access: 'getJobRequest',
        component: './job-requests/candidate',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.RECRUITMENT_JOB_REQUESTS_CANDIDATE_DETAIL}:id`,
        name: 'candidateDetail',
        access: 'getJobRequest',
        component: './job-requests/candidate/detail',
      },
      {
        path: ROUTES.RECRUITMENT_INTERVIEWS,
        name: 'interviews',
        component: './interviews',
        access: 'getInterview',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.RECRUITMENT_INTERVIEWS}:id`,
        name: 'interviewDetail',
        access: 'createInterview',
        components: './interviews/detail',
      },
      {
        path: ROUTES.RECRUITMENT_OFFER,
        name: 'offer',
        component: './offer',
        access: 'getOffer',
      },
      {
        hideInMenu: true,
        path: `${ROUTES.RECRUITMENT_OFFER}:id`,
        name: 'offerDetail',
        component: './offer/detail',
        access: 'getOffer'
      },
      {
        path: ROUTES.RECRUITMENT_ONBOARD,
        name: 'onboard',
        component: './onboard',
        access: 'onBoard',
      },
      {
        component: './404',
      },
    ]
  },
  {
    path: ROUTES.NEWS,
    access: 'createUpdateNews',
    name: 'news',
    icon: 'CoffeeOutlined',
    component: './news',
  },
  {
    path: ROUTES.NOTIFICATION,
    access: 'getNotification',
    name: 'notification',
    icon: 'NotificationOutlined',
    component: './notification',
  },
  {
    path: ROUTES.TICKET,
    name: 'ticket',
    icon: 'TagOutlined',
    access: 'getMyTicket',
    routes: [
      {
        path: ROUTES.TICKET_LIST,
        name: 'ticketList',
        access: 'listTicket',
        component: './ticket/management',
      },
      {
        path: ROUTES.TICKET_PROVIDE,
        name: 'ticketProvide',
        access: 'getRequestTickets',
        component: './ticket/provide',
      },
      {
        path: ROUTES.TICKET_RETURN,
        name: 'ticketReturn',
        access: 'getRequestTickets',
        component: './ticket/return',
      },
      {
        path: ROUTES.TICKET_ME,
        name: 'myTicket',
        access: 'getMyTicket',
        component: './ticket/myTicket',
      },
      {
        component: './404',
      },
    ],
  },

  {
    path: '/',
    redirect: ROUTES.DASHBOARD,
  },
  {
    component: './404',
  },
];
