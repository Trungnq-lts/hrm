import { Roles } from '@/consts/roles';
import { useModel } from 'umi';

export const checkAdminOrManager = () => {
  const { initialState } = useModel('@@initialState');
  const roleId = initialState?.currentUser?.roleId;
  return roleId === Roles.ADMIN || roleId == Roles.MANAGER;
};
