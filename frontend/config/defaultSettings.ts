import { Settings as LayoutSettings } from '@ant-design/pro-layout';

const Settings: LayoutSettings & {
  pwa?: boolean;
  logo?: string;
} = {
  navTheme: 'dark',
  // 拂晓蓝
  primaryColor: '#1890ff',
  layout: 'mix',
  contentWidth: 'Fluid',
  fixedHeader: false,
  fixSiderbar: true,
  colorWeak: false,
  title: 'LOTUS',
  pwa: false,
  // logo: '/images/logo_banner.png',
  //logo: '/images/logo_lotus.jpg',
  logo:'/images/lts_group2.png',
  iconfontUrl: '',
};

export default Settings;
