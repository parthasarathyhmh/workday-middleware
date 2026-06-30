export enum LogMiddleware {
  JOB_POST = 'Job Post',
  ZOHO_WEBHOOK = 'Zoho Webhook',
  AUTH = 'Auth',
  EMPLOYEE = 'Employee',
}

export enum LogApi {
  SAVE_JOB_POST = 'SaveJobPost',
  GET_ALL_JOB_POSTS = 'GetAllJobPosts',
  GET_JOB_POST_BY_BU = 'GetJobPostByBu',
  GET_BU_LIST = 'GetBuList',
  CREATE_EMPLOYEE = 'CreateEmployee',
  DELETE_EMPLOYEE = 'DeleteEmployee',
  E_SIGN = 'E-Sign',
  GET_PROFILE = 'GetProfile',
  LOGIN = 'Login',
}
