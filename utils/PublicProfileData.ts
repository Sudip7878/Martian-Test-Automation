import { loginData } from './LoginData';

export const PP_002_ROLES = [
  {
    name: 'fan',
    login: loginData.martianFan,
    homeUrlEnvName: 'MARTIAN_FAN_HOME_URL',
    privateProfilePath: '/martian/profile',
    handle: 'martian1',
  },
  {
    name: 'industry worker',
    login: loginData.industryWorker,
    homeUrlEnvName: 'INDUSTRY_WORKER_HOME_URL',
    privateProfilePath: '/industry/profile',
    handle: 'industry4',
  },
] as const;
