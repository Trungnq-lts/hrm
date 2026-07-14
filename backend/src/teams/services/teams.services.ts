import { company } from './../../companies/data/companys';
import { departments } from './../../departments/data/departments';
import { Injectable } from '@nestjs/common';
import { In, Like, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TeamEntity } from '@/entities/team.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CreateTeamDto } from '../dto';
import { Teams, listPositions } from '../data/teams';
import { CBadRequestException } from '@/common/exception';
import { ErrorMessages } from '@/common/constant/error';
import { DepartmentEntity } from '@/entities/department.entity';
import { CompanyEntity } from '@/entities/company.entity';

@Injectable()
export class TeamServices extends TypeOrmCrudService<TeamEntity> {
  constructor(
    @InjectRepository(TeamEntity)
    private repository: Repository<TeamEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(CompanyEntity)
    private companyRepository: Repository<CompanyEntity>,
  ) {
    super(repository);
    this.dumpMarkets();
  }

  async dumpMarkets() {
    const count = await this.repo.count();
    let departments = await this.departmentRepository.find();
    if (count == 0) {
      for (const team of listPositions) {
        for (const [index, department] of departments.entries()) {
          if (department.name.trim().toLowerCase() == team.department.trim().toLowerCase()) {
            const departmentId = department?.id
            team.data.forEach(async (value) => {
              await this.repo.insert({ departmentId, name: value.team, title: value.position });
              departments.splice(index, 1)
            })
            continue;
          }
        }
      }
    }
  }
  async delete(id: string) {
    await this.repo.softDelete({
      id: In([id]),
    });
  }

  async getTeams(params: any) {
    const { page, limit, title, name, departmentId, companyId } = params
    const valueFilter: any = {};

    if (title) {
      valueFilter.title = Like(`%${title.trim()}%`);
    }
    if (name) {
      valueFilter.name = Like(`%${name.trim()}%`);
    }
    if (departmentId) {
      valueFilter.departmentId = departmentId
    }
    const teams = await this.repository.find({
      where: valueFilter,
      order: { createdAt: 'DESC' }
    })

    const departments = await this.departmentRepository.find();
    const companys = await this.companyRepository.find();
    const data = teams.reduce((list, team) => {
      let companyName = '', departmentName = ''
      const department = departments.find(v => v?.id === team.departmentId);
      if (department) {
        departmentName = department.name
        companyName = companys.find(v => v?.id === department?.companyId).name;
      }
      if (!companyId || companyId === department?.companyId) {
        return [...list,
        {
          id: team.id, name: team.name, title: team.title,
          department: departmentName, company: companyName,
          departmentId: team?.departmentId,
          companyId: department?.companyId
        }]
      }
      return list
    }, [])

    return {
      total: data.length,
      data: data,
    }
  }

  async createTeam(params: CreateTeamDto) {
    const { title, name, departmentId } = params
    const team = await this.repo.findOne({ where: { name: name, departmentId: departmentId } })
    const newTeam = [];
    if (team) {
      throw new CBadRequestException(ErrorMessages.NAME_HAS_EXISTED)
    }
    newTeam.push({ name, title, departmentId })
    return await this.repository.insert(newTeam)
  }

}