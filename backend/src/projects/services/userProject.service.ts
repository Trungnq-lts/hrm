import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectEntity } from '@/entities/project.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { UserEntity } from '@/entities/user.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { CBadRequestException } from '@/common/exception';
import { ErrorMessages } from '@/common/constant/error';
import { UserProjectStatus } from '@/common/constant/project';

@Injectable()
export class UserProjectService extends TypeOrmCrudService<UserProjectEntity> {
  constructor(
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(CustomerEntity)
    private customerRepository: Repository<CustomerEntity>,
  ) {
    super(userProjectRepository);
  }

  async changeStatus(id: string, status: string) {
    const userProject = await this.repo.findOne({ id });
    if (!userProject) throw new CBadRequestException(ErrorMessages.NOT_FOUND_CONVERSATION_MEMBER);
    userProject.status = status || UserProjectStatus.ACTIVE;
    return this.repo.save(userProject)
  }
}