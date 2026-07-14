import { CompanyEntity } from "@/entities/company.entity";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { TypeOrmCrudService } from "@nestjsx/crud-typeorm";
import { Repository } from "typeorm";
import { UserEntity } from '@/entities/user.entity';
import { DepartmentEntity } from "@/entities/department.entity";
import { ContractService } from "@/contract/services/contracts.service";

@Injectable()
export class CompanyService extends TypeOrmCrudService<CompanyEntity> {
  constructor(
    @InjectRepository(CompanyEntity)
    private repository: Repository<CompanyEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(CompanyEntity)
    private companyRepository: Repository<CompanyEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    private contractService: ContractService,
  ) {
    super(repository);
  }

  async getCompanyUsers() {
    const result = [];
    const contracts = await this.contractService.find();
    const contractCTVInData = contracts.find(contract => contract?.code === 'CTV')
    const contractHDTVInData = contracts.find(contract => contract?.code === 'HDTV')
    const [users, companyInData, departmentInData] = await Promise.all([
      this.userRepository.find({ where: { isActive: true } }),
      this.companyRepository.find({}),
      this.departmentRepository.find({ relations: ['company'] })
    ])

    const _row = (id: string, code: string, name: string, EMP: number, CON: number, HDTV: number, numberUsers: number) => ({
      id,
      code,
      name,
      EMP,
      CON,
      HDTV,
      numberUsers
    });

    const ctvs = users.filter(user => (user?.contractId === contractCTVInData?.id));
    const hdtvs = users.filter(user => (user?.contractId === contractHDTVInData?.id));
    const emps = users.filter(user => (![contractCTVInData?.id, contractHDTVInData?.id].includes(user?.contractId)));

    /**tìm trong mỗi company */
    companyInData.forEach(com => {

      let totalMemberInCompany = 0;
      let totalEMPMember = 0;
      let totalCONMember = 0;
      let totalHDTVMember = 0;
      const companyCode = com?.code;
      const companyId = com?.id;

      // tìm tất cả các bộ phận trong một công ty.
      const departmentFilterCompany = departmentInData.filter(dep => {
        return (dep?.company?.id === companyId)
      })

      /**tìm theo CON */
      departmentFilterCompany.forEach(dep => {
        const departmentId = dep?.id;
        const departmentCode = dep?.code;
        let countUserInDepartment = 0;

        ctvs.forEach(user => {
          if (user?.departmentId === departmentId) {
            countUserInDepartment++;
            totalMemberInCompany++;
          }
        });
        if (countUserInDepartment > 0) {
          totalCONMember += countUserInDepartment;
        }
      });

      /**tìm theo EMP */
      departmentFilterCompany.forEach(dep => {
        const departmentId = dep?.id;
        const departmentCode = dep?.code;
        let countUserInDepartment = 0;
        emps.forEach(user => {
          if (user?.departmentId === departmentId) {
            countUserInDepartment++;
            totalMemberInCompany++;
          }
        });
        if (countUserInDepartment > 0) {
          totalEMPMember += countUserInDepartment;
        }
      });

      departmentFilterCompany.forEach(dep => {
        const departmentId = dep?.id;
        const departmentCode = dep?.code;
        let countUserInDepartment = 0;
        hdtvs.forEach(user => {
          if (user?.departmentId === departmentId) {
            countUserInDepartment++;
            totalMemberInCompany++;
          }
        });
        if (countUserInDepartment > 0) {
          totalHDTVMember += countUserInDepartment;
        }
      });
      result.push(_row(companyId, com?.code, com?.name, totalEMPMember, totalCONMember, totalHDTVMember, totalMemberInCompany));
    });
    return { data: result }
  }
}
