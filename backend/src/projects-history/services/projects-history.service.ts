
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { Repository } from 'typeorm';
import { UserIdentity } from '@/common/decorator/auth.decorator';
import { checkUserRole } from '@/common/util/checkrole';
import { RolePerms } from '@/common/constant/role';
import { ErrorMessages } from '@/common/constant/error';
import { CBadRequestException } from '@/common/exception';
import { ProjectEntity } from '@/entities/project.entity';
import { ProjectHistoryTypes } from '@/common/constant/project';
import { UserRoleInProject } from '@/common/constant/user';

@Injectable()
export class ProjectHistoryService extends TypeOrmCrudService<ProjectHistoryEntity> {
  constructor(
    @InjectRepository(ProjectHistoryEntity)
    private projectHistoryRepository: Repository<ProjectHistoryEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>
  ) {
    super(projectHistoryRepository);
    this.dumProjectHistory()
  }

  async __isPermissionCreateUpdate(user: UserIdentity) {
    const isCreate = checkUserRole(user, [RolePerms.CREATE_PROJECT, RolePerms.UPDATE_PROJECT])
    if (!isCreate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_USER_ROLE_TO_CREATE_PROJECT);
    }
  }

  async dumProjectHistory() {
    const countHistory = await this.projectHistoryRepository.count()
    const currentProject = await this.projectRepository.find({relations: ['userProjects']})
    if (countHistory === 0 && currentProject.length > 0) {
      for (let x of currentProject) {
        x['pmId'] = x.userProjects?.find(y=>y.roleInProject == UserRoleInProject.PM)?.userId
        await this.projectHistoryRepository.save({projectId: x?.id, type: ProjectHistoryTypes.CREATED, data: JSON.stringify(x)})
      }
    }
  }

  async getHistoryByProjectId(projectId: string, user: UserIdentity){
    await this.__isPermissionCreateUpdate(user);
    const listHistory = await this.projectHistoryRepository.find({where: projectId, order: {createdAt: 'DESC'}})
    return listHistory
  }

}
