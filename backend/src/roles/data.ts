import { RoleEntity } from '@/entities/role.entity';

export const roleData: RoleEntity[] = [
  {
    id: 1,
    name: 'Admin',
    slug: 'admin',
    permissions: ['all'],
    isCanEdit: false,
  },
  {
    id: 2,
    name: 'Manager',
    slug: 'manager',
    permissions: ['all'],
    isCanEdit: false,
    roleId: 1,
  },
  {
    id: 3,
    name: 'Project Manager',
    slug: 'project-manager',
    permissions: ['all'],
    isCanEdit: false,
    roleId: 1,
  },
  {
    id: 4,
    name: 'Member',
    slug: 'member',
    permissions: ['all'],
    isCanEdit: false,
    roleId: 3,
  },
];
