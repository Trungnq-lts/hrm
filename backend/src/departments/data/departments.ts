import { UserDepartment } from '@Constant/user';
import { DepartmentEntity } from '@/entities/department.entity';

export const departments: DepartmentEntity[] = [
  {
    name: UserDepartment.ANNO,
    code: UserDepartment.ANNO,
  },
  {
    name: UserDepartment.COMMON,
    code: UserDepartment.COMMON,
  },
  {
    name: UserDepartment.DEV,
    code: UserDepartment.DEV,
  },
  {
    name: UserDepartment.HR,
    code: UserDepartment.HR,
  },
  {
    name: UserDepartment.MARKETING,
    code: UserDepartment.MARKETING,
  },
  {
    name: UserDepartment.SALES,
    code: UserDepartment.SALES,
  },
  {
    name: UserDepartment.TEST,
    code: UserDepartment.TEST,
  },
  {
    name: UserDepartment.FA,
    code: UserDepartment.FA,
  },
  {
    name: UserDepartment.LA,
    code: UserDepartment.LA,
  },
  {
    name: UserDepartment.BOD,
    code: UserDepartment.BOD,
  },
];
