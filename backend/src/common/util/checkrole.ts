import { UserIdentity } from '@Decorator/auth.decorator';

export const checkUserRole = (user: UserIdentity, roles: string[]): boolean => {
  const userRole = user?.pers || [];
  if (!userRole) return false;
  if (userRole['all']) return true;
  return roles.some(r => userRole[r])
};
