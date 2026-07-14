import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CBadRequestException } from '@Common/exception';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { UserEntity } from '@/entities/user.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CreateJobRequestsDto, UpdateJobRequestsDto } from '../dto';
import { DepartmentEntity } from '@/entities/department.entity';
import { JobRequestPriority, JobRequestStatuses } from '@Constant/jobRequest';
import { NotificationService } from '@/notification/services/notification.service';
import { ENotification, NotificationType } from '@Constant/notification';
import { checkUserRole } from '@Util/checkrole';
import { RolePerms } from '@Constant/role';

@Injectable()
export class JobRequestService extends TypeOrmCrudService<JobRequestEntity> {
  constructor(
    @InjectRepository(JobRequestEntity)
    private repository: Repository<JobRequestEntity>,
    @InjectRepository(SkillEntity)
    private skillRepository: Repository<SkillEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    private notiService: NotificationService,
  ) {
    super(repository);
  }

  async getJobRequest(id: string) {
    return await this.repo.findOne({ where: { id } });
  }

  async jobRequests() {
    const skills = await this.skillRepository.find({ select: ['id', 'code'] });
    const jobRequests = await this.repo.find({ relations: ['department', 'project', 'user'] });
    let data = [];
    for (const jobRequest of jobRequests) {
      const jobSkillIds = JSON.parse(jobRequest?.skillId);
      const jobSkills = skills.filter(v => jobSkillIds?.includes(v?.id))
      if (jobSkills) {
        data.push({ ...jobRequest, jobSkills })
      }
    }
    return data;
  }

  async jobRequestsNew(query: any) {
    const skills = await this.skillRepository.find({ select: ['id', 'code'] });
    const jobRequests = await this.repo.find({ relations: ['department', 'project', 'user'] });
    let data = [];
    for (const jobRequest of jobRequests) {
      const jobSkillIds = JSON.parse(jobRequest?.skillId);
      const languages = JSON.parse(jobRequest?.languages);
      const jobSkills = skills.filter(v => jobSkillIds?.includes(v?.id))
      if (jobSkills) {
        data.push({ ...jobRequest, jobSkills, languages })
      }
    }
    return data?.filter(v =>
      v.status !== JobRequestStatuses.ACCEPT
      && (!query?.code || v?.code?.toLocaleLowerCase().search(query?.code.toLocaleLowerCase()) !== -1)
      && (!query?.skillId || v?.jobSkills?.some(skill => skill.code.toLocaleLowerCase().includes(query?.skillId.toLocaleLowerCase())))
      && (!query?.projectId || v?.project?.code?.toLocaleLowerCase().search(query?.projectId.toLocaleLowerCase()) !== -1)
      && (!query?.departmentId || v?.department?.name?.toLocaleLowerCase().search(query?.departmentId.toLocaleLowerCase()) !== -1)
      && (!query?.status || v?.status?.toLowerCase() === query?.status?.toLowerCase())
    );
  }

  async jobRequestsAccepted(query: any) {
    const skills = await this.skillRepository.find({ select: ['id', 'code'] });
    const jobRequests = await this.repo.find({ relations: ['department', 'project', 'user'] });
    let data = [];
    for (const jobRequest of jobRequests) {
      const jobSkillIds = JSON.parse(jobRequest?.skillId);
      const jobSkills = skills.filter(v => jobSkillIds?.includes(v?.id))
      if (jobSkills) {
        data.push({ ...jobRequest, jobSkills })
      }
    }
    return data?.filter(v =>
      v.status === JobRequestStatuses.ACCEPT
      && (!query?.code || v?.code?.toLocaleLowerCase().search(query?.code.toLocaleLowerCase()) !== -1)
      && (!query?.skillId || v?.jobSkills?.some(skill => skill.code.toLocaleLowerCase().includes(query?.skillId.toLocaleLowerCase())))
      && (!query?.projectId || v?.project?.code?.toLocaleLowerCase().search(query?.projectId.toLocaleLowerCase()) !== -1)
      && (!query?.departmentId || v?.department?.name?.toLocaleLowerCase().search(query?.departmentId.toLocaleLowerCase()) !== -1)
      && (!query?.title || v?.title?.toLowerCase().search(query?.title?.toLowerCase()) !== -1)
    );
  }

  async createJobRequest(payload: CreateJobRequestsDto) {
    const listJobRequest = [];
    const { companyId, departmentId, name, title, projectId, account } = payload;
    const users = await this.userRepository.find({ select: ['username', 'id'], relations: ['role'] })
    const department = await this.departmentRepository.findOne({ where: { id: departmentId } });
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    const listUserAcceptNoti = users.filter(u => (u?.role?.permissions.find(per => per === RolePerms.ACCEPT_REJECT_JOB_REQUESTS.toString())))
    const userId = users.find(u => u?.username === account)?.id;
    if (payload?.jobHistories && payload.jobHistories.length > 0) {
      for (const jobHistory of payload?.jobHistories) {
        const { interest, description, maxMoney, minMoney, number, level, priority, request, commissions, languages } = jobHistory
        const code = `${department?.code}_${project?.code}_${name}_${level}_${languages.join('_')}`;
        const stringLanguage = (jobHistory?.languages && jobHistory?.languages.length > 0) ? JSON.stringify(jobHistory?.languages) : "";
        const stringSkillId = (jobHistory?.skills && jobHistory?.skills.length > 0) ? JSON.stringify(jobHistory?.skills) : "";
        listJobRequest.push({
          code,
          name,
          userId,
          companyId,
          departmentId,
          projectId,
          title: name,
          number,
          level,
          interest,
          request,
          commissions: commissions ?? 0,
          priority: priority ?? JobRequestPriority.LOW,
          minMoney,
          maxMoney,
          jobDescription: description,
          languages: stringLanguage,
          skillId: stringSkillId,
          status: JobRequestStatuses.NEW,
        })
      }
    }

    const results = await this.repository.save(listJobRequest);
    const notifications = [];
    for (const result of results) {
      for (const userAcceptNoti of listUserAcceptNoti) {
        this.notiService.sendNotification(userAcceptNoti?.id, NotificationType.JOB_REQUEST, ENotification.JOB_REQUEST_TITLE, ENotification.JOB_REQUEST_BODY, {
          id: result?.id,
          username: account,
          title: title,
          level: result?.level,
        });
      }
    }
  }


  async acceptJobRequest(id: string, user: UserIdentity) {
    const jobRequest = await this.repository.findOne({ where: { id } });
    if (!jobRequest || (jobRequest?.status !== JobRequestStatuses.NEW)) {
      throw new CBadRequestException(ErrorMessages.INVALID_JOB_REQUEST_STATUS);
    }
    if (!checkUserRole(user, [RolePerms.ACCEPT_REJECT_JOB_REQUESTS])) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_DECISION_REQUEST);
    }
    return await this.repository.save({ id, status: JobRequestStatuses.ACCEPT });
  }

  async rejectJobRequest(id: string, user: UserIdentity) {
    const jobRequest = await this.repository.findOne({ where: { id } });
    const users = await this.userRepository.find({ select: ['username', 'id'] })
    const username = users.find(u => u?.id === jobRequest?.userId)?.username;
    if (!jobRequest || jobRequest?.status !== JobRequestStatuses.NEW) {
      throw new CBadRequestException(ErrorMessages.INVALID_JOB_REQUEST_STATUS);
    }
    if (!checkUserRole(user, [RolePerms.ACCEPT_REJECT_JOB_REQUESTS])) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_DECISION_REQUEST);
    }
    const rs = await this.repository.save({ id, status: JobRequestStatuses.REJECT });
    if (rs) {
      this.notiService.sendNotification(jobRequest?.userId, NotificationType.REJECT_JOB_REQUEST, ENotification.REJECT_JOB_REQUEST_TITLE, ENotification.REJECT_JOB_REQUEST_BODY, {
        id: jobRequest?.id,
        username,
        title: jobRequest.title,
        level: jobRequest.level
      });
    }
    return rs;
  }

  async updateJobRequest(id: string, payload: UpdateJobRequestsDto) {
    const listJobRequest = [];
    const { companyId, departmentId, name, title, projectId, account } = payload;
    const users = await this.userRepository.find({ select: ['username', 'id'], relations: ['role'] })
    const department = await this.departmentRepository.findOne({ where: { id: departmentId } });
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    const listUserAcceptNoti = users.filter(u => (u?.role?.permissions.find(per => per === RolePerms.ACCEPT_REJECT_JOB_REQUESTS.toString())))
    const userId = users.find(u => u?.username === account)?.id;
    if (payload?.jobHistories && payload.jobHistories.length > 0) {
      for (const jobHistory of payload?.jobHistories) {
        const { interest, description, maxMoney, minMoney, number, level, priority, request, commissions, languages } = jobHistory
        const code = `${department?.code}_${project?.code}_${name}_${level}_${languages.join('_')}`;
        const stringLanguage = (jobHistory?.languages && jobHistory?.languages.length > 0) ? JSON.stringify(jobHistory?.languages) : "";
        const stringSkillId = (jobHistory?.skills && jobHistory?.skills.length > 0) ? JSON.stringify(jobHistory?.skills) : "";
        listJobRequest.push({
          id,
          code,
          name,
          userId,
          companyId,
          departmentId,
          projectId,
          title: name,
          number,
          level,
          interest,
          request,
          commissions: commissions ?? 0,
          priority: priority ?? JobRequestPriority.LOW,
          minMoney,
          maxMoney,
          description,
          languages: stringLanguage,
          skillId: stringSkillId,
          status: JobRequestStatuses.NEW,
        })
      }
    }

    const results = await this.repository.save(listJobRequest);
    const notifications = [];
    for (const result of results) {
      for (const userAcceptNoti of listUserAcceptNoti) {
        this.notiService.sendNotification(userAcceptNoti?.id, NotificationType.JOB_REQUEST, ENotification.JOB_REQUEST_TITLE, ENotification.JOB_REQUEST_BODY, {
          id: result?.id,
          username: account,
          title: title,
          level: result?.level,
        });
      }
    }
  }
}
