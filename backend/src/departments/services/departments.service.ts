import { Injectable } from '@nestjs/common';
import { In, Like, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CNotFoundRequestException } from '@Common/exception';
import { UserDepartment } from '@Constant/user';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { departments } from '../data/departments';
import { DepartmentEntity } from '@/entities/department.entity';
import { AuthService } from '@/auth/services/auth.service';
import { UserEntity } from '@/entities/user.entity';

@Injectable()
export class DepartmentService extends TypeOrmCrudService<DepartmentEntity> {
  constructor(
    @InjectRepository(DepartmentEntity)
    private repository: Repository<DepartmentEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private authService: AuthService,
  ) {
    super(repository);
    this.dumDepartment();
  }

  async dumDepartment() {
    const count = await this.repo.count();
    if (count === 0) {
      await this.repo.insert(departments);
    }
    const departmentDev = await this.repo.findOne({ where: { code: UserDepartment.COMMON } });
    await this.authService.dumpUsers(departmentDev?.id);
  }

  async delete(id: string) {
    const department = await this.repo.findOne({ where: { id } });
    const listTotalEmployeeInProject = await this.fetchTotalEmployeeInProject();
    const checkCountEmployee = listTotalEmployeeInProject.some(v => (v?.id === id && v?.total > 0));

    if (checkCountEmployee) throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_DELETE_DEPARTMENT_WHEN_TOTAL_EMPLOYEE_MORE_THAN_0)
    if (!department) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_DEPARTMENT)
    }
    await this.repo.softDelete({ id: In([id]) });
  }

  async fetchTotalEmployeeInProject() {
    const query = `SELECT department_id as id, COUNT(*) as total FROM users u WHERE deleted_at IS NULL and is_active = true GROUP BY department_id ;`
    const totalEmployee = await this.userRepository.query(query);
    return totalEmployee;
  }

  async listDepartment() {
    const data  = await this.repo
    .createQueryBuilder('department')
    .leftJoinAndSelect('department.company', 'company')
    .select(["department.id","department.code","company.id","company.code"])
    .getMany();
    return {data}
  }
  
  async getDepartments(params: any) {
    const { page, limit, code, name, company } = params as { page: number; limit: number; code: string; name: string; company: string };
    const valueFilter: any = {};

    if (code) {
      valueFilter.code = Like(`%${code.toUpperCase()}%`);
    }
    if (name) {
      valueFilter.name = Like(`%${name.toUpperCase()}%`);
    }
    if (company) {
      valueFilter.company = {
        name: Like(`%${company.toLowerCase()}%`)
      }
    }
    const departments = await this.repo.find({
      where: valueFilter,
      relations: ['users', 'company'],
      order: { name: 'ASC' }
    })

    const data = departments.map(department => {
      let totalEmployee = 0;
      const users = [];
      for (const user of department.users) {
        if (user.isActive ) {
          totalEmployee++;
          users.push({ id: user.id, fullname: user?.fullname, username: user.username });
        }
      }
      return {
        id:department.id,
        code: department.code,
        name: department.name,
        totalEmployee,
        companyId: department.companyId,
        company: department.company,
        users
      }
    })

    return {
      total: data.length,
      data: data,
    }
  }
}
