declare module 'slash2';
declare module '*.css';
declare module '*.less';
declare module '*.scss';
declare module '*.sass';
declare module '*.svg';
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.bmp';
declare module '*.tiff';
declare module 'omit.js';
declare module 'numeral';
declare module '@antv/data-set';
declare module 'mockjs';
declare module 'react-fittext';
declare module 'bizcharts-plugin-slider';

// preview.pro.ant.design only do not use in your production ;
// preview.pro.ant.design Dedicated environment variable, please do not use it in your project.
declare let ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION: 'site' | undefined;

declare const REACT_APP_ENV: 'test' | 'dev' | 'pre' | false;

declare const API_URL: string;
declare const API_SOCKET: string;
declare const API_EMAIL: string;

declare namespace ACCESS {
  type Check = {
    listRole: boolean;
    createUpdateRole: boolean;
    deleteRole: boolean;
    resetOffDay: boolean;
    viewEmployeeReports:boolean;

    listUser: boolean;
    createUpdateUser: boolean;
    listIdAndNameUsers: boolean;

    listRank: boolean;
    createUpdateRank: boolean;
    deleteRank: boolean;

    listRequest: boolean;
    getReviewedRequests: boolean;
    getProjectRequests: boolean;
    getMyRequest: boolean;
    createRequest: boolean;
    updateRequest: boolean;
    deleteRequest: boolean;
    approveRejectLeaveRequestNormal: boolean;
    approveLeaveRequestSpecialOrOt: boolean;
    rejectLeaveRequestSpecialOrOt: boolean;
    reviewRequest: boolean;
    importExcel: boolean;

    listProject: boolean;
    getAllProject: boolean;
    createProject: boolean;
    updateProject: boolean;
    deleteProject: boolean;
    addAllocateMemberInProject: boolean;
    viewMembersInProject: boolean;
    getProjectPlan:boolean;

    listCustomer: boolean;
    createUpdateCustomer: boolean;
    deleteCustomer: boolean;
    listCustomerIdAndName: boolean;

    listCv: boolean;
    createUpdateCv: boolean;
    deleteCv: boolean;
    listCvIdAndName: boolean;
    createUpdateSkill: boolean;

    listAllocation: boolean;
    createAllocation: boolean;
    updateAllocation: boolean;
    deleteAllocation: boolean;

    listDepartment: boolean;
    createUpdateDepartment: boolean;
    deleteDepartment: boolean;

    holidaySetting: boolean;

    jobSetting: boolean;

    listContract: boolean;
    listContractOfMe: boolean;
    createUpdateContract: boolean;
    deleteContract: boolean;
    importExcelContractHistories: boolean;

    timekeeping: boolean;
    getAllTimekeepingError: boolean;
    getTimekeepingErrorManagement: boolean;
    getMyTimekeepingError: boolean;
    confirmTimekeepingErrorManagement: boolean;
    updateReasonTimekeepingErrorOfMe: boolean;
    updateAllReasonTimekeepingError: boolean;
    updateManagerTimekeepingError: boolean;
    createRequestsTimeKeeping:boolean;
    leaderConFirm:boolean;
    leaderReject:boolean;
    exportExcelTimekeepingError: boolean;
    deleteTimekeepingError: boolean;

    listCompany: boolean;
    createUpdateCompany: boolean;

    viewReport: boolean;

    viewResourceDashboard: boolean;
    exportExcelResourceDashboard: boolean;

    getJobRequest: boolean;
    createJobRequest:boolean;
    acceptRejectJobRequest:boolean;

    createInterview: boolean;
    getInterview:boolean;

    createCandidate:boolean;

    createRoundResult:boolean;

    getOffer:boolean;
    getOfferCv: boolean;
    createUpdateOffer:boolean;

    getNews:boolean;
    createUpdateNews:boolean;
    deleteNews:boolean;

    createUpdateMarket:boolean;

    getNotification:boolean,
    createUpdateNotification:boolean

    listTicket: boolean;
    getMyTicket: boolean;
    createTicket: boolean;
    updateTicket: boolean;
    deleteTicket: boolean;

    getRequestTickets: boolean;
    createRequestTicket: boolean;
    updateRequestTicket: boolean;
    deleteRequestTicket: boolean;
    approveRejectRequestTicket: boolean;
    exportExcelTicket: boolean;

    getBudgetPlan:boolean,
    createUpdateBudgetPlan:boolean,
    deleteBudgetPlan:boolean,
  };
}

