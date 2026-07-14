
/**
 * @see https://umijs.org/zh-CN/plugins/plugin-access
 * */

const checkRole = (currentUser: API.CurrentUser | undefined) => {
  return (role: string): boolean => {
    if (!currentUser || !currentUser.permissions) {
      return false;
    }

    const per = currentUser.permissions;
    if (per.includes('all')) {
      return true;
    }
    return per.includes(role);
  };
};

export default function access(
  initialState: {currentUser?: API.CurrentUser} | undefined,
): ACCESS.Check {
  const {currentUser} = initialState ?? {};
  const c = checkRole(currentUser);

  return {
    listRole: c('GET_ROLES'),
    createUpdateRole: c('CREATE_UPDATE_ROLE'),
    deleteRole: c('DELETE_ROLE'),
    resetOffDay: c('RESET_OFF_DAY_AND_OFF_OT_DAY'),

    listUser: c('GET_USERS'),
    createUpdateUser: c('CREATE_UPDATE_USER'),
    listIdAndNameUsers: c('GET_ID_NAME_USERS'),
    viewEmployeeReports:c('VIEW_EMPLOYEE_REPORTS'),

    listRank: c('GET_RANKS'),
    createUpdateRank: c('CREATE_UPDATE_RANK'),
    deleteRank: c('DELETE_RANK'),

    listRequest: c('GET_REQUESTS'),
    getReviewedRequests: c('GET_REVIEWED_REQUESTS'),
    getProjectRequests: c('GET_REQUESTS_BY_PROJECT'),
    getMyRequest: c('GET_MY_REQUEST'),
    createRequest: c('CREATE_REQUEST'),
    updateRequest: c('UPDATE_REQUEST'),
    deleteRequest: c('DELETE_REQUEST'),
    approveRejectLeaveRequestNormal: c('APPROVE_REJECT_LEAVE_REQUEST_NORMAL'),
    approveLeaveRequestSpecialOrOt: c('APPROVE_LEAVE_REQUEST_SPECIAL_OR_OT'),
    rejectLeaveRequestSpecialOrOt: c('REJECT_LEAVE_REQUEST_SPECIAL_OR_OT'),
    reviewRequest: c('REVIEW_REQUEST'),
    importExcel: c('IMPORT_EXCEL'),

    listProject: c('GET_PROJECTS'),
    getAllProject: c('GET_ALL_PROJECTS'),
    createProject: c('CREATE_PROJECT'),
    updateProject: c('UPDATE_PROJECT'),
    deleteProject: c('DELETE_PROJECT'),
    addAllocateMemberInProject: c('ADD_ALLOCATE_MEMBER_IN_PROJECT'),
    viewMembersInProject: c('VIEW_MEMBERS_IN_PROJECT'),
    getProjectPlan: c('GET_PROJECT_PLAN'),

    listCustomer: c('GET_CUSTOMERS'),
    createUpdateCustomer: c('CREATE_UPDATE_CUSTOMER'),
    deleteCustomer: c('DELETE_CUSTOMER'),
    listCustomerIdAndName: c('LIST_CUSTOMER_ID_AND_NAME'),

    listCv: c('GET_CVS'),
    createUpdateCv: c('CREATE_UPDATE_CV'),
    deleteCv: c('DELETE_CV'),
    listCvIdAndName: c('LIST_CV_ID_AND_NAME'),
    createUpdateSkill: c('CREATE_UPDATE_SKILL'),

    listAllocation: c('GET_ALLOCATIONS'),
    createAllocation: c('CREATE_ALLOCATION'),
    updateAllocation: c('UPDATE_ALLOCATION'),
    deleteAllocation: c('DELETE_ALLOCATION'),

    timekeeping: c('GET_TIMEKEEPING'),
    getAllTimekeepingError: c('GET_ALL_TIMEKEEPING_ERROR'),
    getTimekeepingErrorManagement: c('GET_ALL_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT'),
    getMyTimekeepingError: c('GET_ALL_TIMEKEEPING_ERROR_OF_ME'),
    confirmTimekeepingErrorManagement: c('CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT'),
    updateReasonTimekeepingErrorOfMe: c('UPDATE_REASON_TIMEKEEPING_ERROR_OF_ME'),
    updateAllReasonTimekeepingError: c('UPDATE_REASON_ALL_TIMEKEEPING_ERROR'),
    updateManagerTimekeepingError: c('UPDATE_MANAGER_TIMEKEEPING_ERROR'),
    exportExcelTimekeepingError: c('EXPORT_EXCEL_TIMEKEEPING_ERROR'),
    deleteTimekeepingError: c('DELETE_TIMEKEEPING_ERROR'),
    leaderConFirm:c('LEADER_CONFIRM'),
    leaderReject: c('LEADER_REJECT'),
    createRequestsTimeKeeping: c('CREATE_REQUESTS_TIMEKEEPING'),

    listDepartment: c('GET_DEPARTMENTS'),
    createUpdateDepartment: c('CREATE_UPDATE_DEPARTMENTS'),
    deleteDepartment: c('DELETE_DEPARTMENT'),

    holidaySetting: c('HOLIDAY_SETTING'),

    jobSetting: c('JOB_SETTING'),

    listContract: c('GET_CONTRACTS'),
    listContractOfMe: c('GET_CONTRACT_OF_ME'),
    createUpdateContract: c('CREATE_UPDATE_CONTRACTS'),
    deleteContract: c('DELETE_CONTRACT'),
    importExcelContractHistories: c('IMPORT_EXCEL_CONTRACT_HISTORIES'),

    listCompany: c('GET_COMPANYS'),
    createUpdateCompany: c('CREATE_UPDATE_COMPANYS'),

    viewReport: c('VIEW_REPORT'),

    viewResourceDashboard: c('VIEW_RESOURCE_DASHBOARD'),
    exportExcelResourceDashboard: c('EXPORT_EXCEL_RESOURCE_DASHBOARD'),

    getJobRequest: c('GET_JOB_REQUESTS'),
    createJobRequest: c('CREATE_UPDATE_JOB_REQUEST'),
    acceptRejectJobRequest: c('ACCEPT_REJECT_JOB_REQUESTS'),

    createInterview: c('CREATE_UPDATE_INTERVIEW'),
    getInterview: c('GET_INTERVIEW'),

    createCandidate: c('CREATE_UPDATE_CANDIDATE'),

    createRoundResult: c('CREATE_UPDATE_ROUND_RESULT'),

    getOffer: c('GET_OFFERS'),
    getOfferCv: c('GET_OFFER_CVS'),
    createUpdateOffer: c('CREATE_UPDATE_OFFER'),

    getNews:c('GET_NEWS'),
    createUpdateNews:c('CREATE_UPDATE_NEWS'),
    deleteNews:c('DELETE_NEWS'),

    createUpdateMarket: c('CREATE_UPDATE_MARKETS'),

    getNotification:c('GET_NOTIFICATION'),
    createUpdateNotification: c('CREATE_UPDATE_NOTIFICATION'),

    listTicket: c('GET_TICKETS'),
    getMyTicket: c('GET_MY_TICKET'),
    createTicket: c('CREATE_TICKET'),
    updateTicket: c('UPDATE_TICKET'),
    deleteTicket: c('DELETE_TICKET'),

    getRequestTickets:c('GET_REQUEST_TICKETS'),
    createRequestTicket:c('CREATE_REQUEST_TICKET'),
    updateRequestTicket:c('UPDATE_REQUEST_TICKET'),
    deleteRequestTicket:c('DELETE_REQUEST_TICKET'),
    approveRejectRequestTicket:c('APPROVE_REJECT_REQUEST_TICKET'),
    exportExcelTicket: c('EXPORT_EXCEL_TICKET'),

    getBudgetPlan:c('GET_BUDGET_PLAN'),
    createUpdateBudgetPlan:c('CREATE_UPDATE_BUDGET_PLAN'),
    deleteBudgetPlan:c('DELETE_BUDGET_PLAN'),
  };
}
