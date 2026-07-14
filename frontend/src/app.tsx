import type { Settings as LayoutSettings } from '@ant-design/pro-layout';
import { PageLoading } from '@ant-design/pro-layout';
import { history, request as requestUmi } from 'umi';
import { notification } from 'antd';
import type { RequestConfig, RunTimeLayoutConfig } from 'umi';
import type { ResponseError, RequestOptionsInit } from 'umi-request';
import RightContent from '@/components/RightContent';
import Footer from '@/components/Footer';
import { currentUser as queryCurrentUser, firstLogin, queryPermission } from './services/lotus/user';
import defaultSettings from '../config/defaultSettings';
import { getToken, logoutToken, setToken } from './utils/token';
import { refreshToken } from './services/lotus/auth';
import { intlFormatMessage } from './utils/intl_error';
import { io, Socket } from 'socket.io-client';
import { ROUTES } from '@/consts/route';
const loginPath = ROUTES.AUTH_LOGIN;

/** 获取用户信息比较慢的时候会展示一个 loading */
export const initialStateConfig = {
  loading: <PageLoading />,
};

/**
 * @see  https://umijs.org/zh-CN/plugins/plugin-initial-state
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
  fetchAllInfo?: () => Promise<API.CurrentUser | undefined>;
  socket: Socket;
}> {
  const fetchUserInfo = async (): Promise<API.CurrentUser | undefined> => {
    try {
      const msg = await queryCurrentUser();
      return msg;
    } catch (error) {
      history.push(loginPath);
    }
    return undefined;
  };

  const fetchPermission = async (): Promise<string[]> => {
    try {
      const msg = await queryPermission();
      return msg;
    } catch (error) {}
    return [];
  };

  const fetchAllInfo = async (): Promise<API.CurrentUser | undefined> => {
    const [currentUser, permissions] = await Promise.all([fetchUserInfo(), fetchPermission()]);
    if (currentUser && permissions) {
      currentUser.permissions = permissions;
    }
    
    return currentUser;
  };

  const socket = io(API_SOCKET, {
    extraHeaders: {
      'lts-notification': 'ducna',
    },
    transports: ['websocket'],
  });

  if (history.location.pathname !== loginPath) {
    const currentUser = await fetchAllInfo();
    return {
      fetchUserInfo,
      currentUser,
      fetchAllInfo,
      settings: defaultSettings,
      socket,
    };
  }

  return {
    fetchUserInfo,
    fetchAllInfo,
    settings: defaultSettings,
    socket,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({ initialState, setInitialState }) => {
  return {
    rightContentRender: () => <RightContent />,
    disableContentMargin: false,
    headerTitleRender: (logo) => <a>{logo}</a>,
    waterMarkProps: false,
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        history.push(loginPath);
      }
    },
    links: [],
    menuHeaderRender: undefined,
    childrenRender: (children, props) => {
      return <>{children}</>;
    },
    ...initialState?.settings,
  };
};

const authHeaderInterceptor = (url: string, options: RequestOptionsInit) => {
  const authData = getToken();
  const token = authData.accessToken;
  const authHeader = { Authorization: `Bearer ${token}` };
  const headers = {
    url,
    options: {
      ...options,
      interceptors: true,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    },
  };

  if (!token || token === '') {
    return headers;
  }

  headers.options.headers = { ...options.headers, ...authHeader };

  if (options.requestType === 'form') {
    delete headers.options.headers['Content-Type'];
  }

  return headers;
};

const inRefreshToken = async (response: Response) => {
  const { status, options } = response;
  if (status === 401) {
    try {
      const auth = getToken();
      const data = await refreshToken({
        refreshToken: auth.refreshToken,
      });
      if (data.refreshToken && data.accessToken) {
        setToken(data);
        return requestUmi(response.url, {
          ...options,
          headers: {
            ...options.headers,
            headers: {
              Authorization: `Bearer ${data.accessToken}`,
            },
          },
        });
      } else {
        logoutToken();
        history.push(loginPath);
      }
    } catch (e) {
      logoutToken();
      history.push(loginPath);
    }
  }
  return response;
};

export const request: RequestConfig = {
  prefix: API_URL,
  errorHandler: (error: ResponseError) => {
    const { response } = error;
    console.log('response.error', error);
    const msgDesc = 'error.network.unableConnect';
    const msg = 'error.network.abnormalNetwork';
    if (!response) {
      notification.error({
        description: intlFormatMessage(msgDesc),
        message: intlFormatMessage(msg),
      });
      logoutToken();
      history.push(loginPath);
    }
    throw error;
  },
  requestInterceptors: [authHeaderInterceptor],
  responseInterceptors: [inRefreshToken],
};
