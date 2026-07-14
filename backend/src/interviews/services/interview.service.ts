import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { InterviewEntity } from '@/entities/interview.entity';
import { CvEntity } from '@/entities/cv.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CreateInterviewDto, ResponseInterviewDto, UpdateInterviewDto, UserDto } from '../dto';
import { UserEntity } from '@/entities/user.entity';
import { InterviewStatus, InterviewTypes } from '@Constant/interview';
import { EmailService } from '@/email/services/email.services';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { format } from 'date-fns';
import { EmailTypes } from '@Constant/email';

@Injectable()
export class InterviewService extends TypeOrmCrudService<InterviewEntity> {
  constructor(
    @InjectRepository(InterviewEntity)
    private repository: Repository<InterviewEntity>,
    @InjectRepository(CvEntity)
    private cvRepository: Repository<CvEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(JobRequestEntity)
    private jobRequestRepository: Repository<JobRequestEntity>,
    private mailService: EmailService,
  ) {
    super(repository);
  }

  async createInterview(user: UserIdentity, payload: CreateInterviewDto) {
    const cv = await this.cvRepository.findOne({ where: { id: payload?.cvId }, relations: ['cvSkills'] });
    const emailUsers = await this.userRepository.find({ select: ['id', 'email', 'fullname'], where: { id: In(payload?.interviewer) } });
    const { date, address, link, type } = payload
    const interviewer = JSON.stringify(payload?.interviewer);
    const interviewTime = format(new Date(date), 'HH:mm:ss dd-MM-yyyy')
    const [time, day] = interviewTime.split(" ");
    const dOB = (cv?.birth_day ? `${cv?.birth_day}-` : '') + (cv?.birth_month ? `${cv?.birth_month}-` : '') + (cv?.birth_year ? `${cv?.birth_year}` : '')
    const skill = cv?.cvSkills?.map(v => { return v?.code })?.join(',')
    const dataInvitationEmail = emailUsers?.map(value => {
      return {
        to: value?.email,
        type: EmailTypes.MAIL_INVITATION,
        data: {
          name: value?.fullname,
          interviewTime,
          location: address,
          mainInterviewer: emailUsers[0].fullname,
          linkResultCandidate: link,
          reccerSupport: '0916.382.295 (Mrs Ngoc Anh)',
          type,
          listInterviewer: [
            { no: 1, name: cv?.name, dOB, skill, cv: cv?.linkCv }
          ]
        }
      }
    })
    const dataCandidateEmail = {
      to: cv?.email,
      type: EmailTypes.CANDIDATE,
      data: {
        name: cv?.name,
        date: day,
        time,
        link: type === InterviewTypes.OFFLINE ? address : link,
      }
    }
    const dataEmail: any[] = [...dataInvitationEmail, dataCandidateEmail];
    const success = await this.mailService.sendMail(dataEmail);
    return success ? await this.repository.save({ ...payload, status: InterviewStatus.WAITING, interviewer }) : {};
  }

  async interviews() {
    const interviews = await this.repository.find({
      relations: ['cv', 'jobRequest']
    });
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const rs = interviews.map((interview) => {
      let { interviewer } = interview;
      let filterUsers = [];
      const interviewerIds = JSON.parse(interviewer) || [];
      const { cv, jobRequest } = interview
      let responseInterview: ResponseInterviewDto = JSON.parse(JSON.stringify(interview, ['id', 'status', 'date', 'address', 'link', 'type']))
      responseInterview.cv = JSON.parse(JSON.stringify(cv, ['id', 'name', 'email']))
      responseInterview.jobRequest = JSON.parse(JSON.stringify(jobRequest, ['id', 'code', 'name', 'number']))
      if (interviewerIds.length > 0) {
        filterUsers = users.filter(v => v && v?.id && interviewerIds.includes(v?.id))
      }
      responseInterview.interviewers = filterUsers as UserDto[];
      return responseInterview;
    });
    return rs;
  }

  async getRoundResults(id: string) {
    const foundInterview = await this.repository.findOne(id,
      {
        relations: ['roundResults']
      });
    return foundInterview?.roundResults || [];
  }

  async updateInterview(id: string, payload: UpdateInterviewDto) {
    const interviewer = JSON.stringify(payload?.interviewer);
    await this.repository.save({ ...payload, interviewer, id });
  }
}
