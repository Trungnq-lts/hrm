import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CBadRequestException } from '@Common/exception';
import { UserEntity } from '@/entities/user.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CreateResultsDto } from '../dto';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { InterviewEntity } from '@/entities/interview.entity';
import { EvaluateService } from '@/evaluates/services/evaluate.service';
import { CandidateService } from '@/candidates/service/candidate.service';
import { CV_STATUES } from '@Constant/cv';
import { CvService } from '@/cvs/services/cv.service';
import { CvEntity } from '@/entities/cv.entity';
import { RoundRecruitment, RoundResultStatuses } from '@Constant/roundResult';
import { OfferEntity } from '@/entities/offer.entity';
import { OfferStatuses } from '@Constant/offer';
import { EmailTypes } from '@Constant/email';
import { EmailService } from '@/email/services/email.services';
import { InterviewStatus } from '@Constant/interview';
import { RolePerms } from '@Constant/role';
import { checkUserRole } from '@Util/checkrole';

@Injectable()
export class RoundResultService extends TypeOrmCrudService<RoundResultEntity> {
  constructor(
    @InjectRepository(RoundResultEntity)
    private repository: Repository<RoundResultEntity>,
    @InjectRepository(CvEntity)
    private cvRepository: Repository<CvEntity>,
    @InjectRepository(InterviewEntity)
    private interviewRepository: Repository<InterviewEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(OfferEntity)
    private offerRepository: Repository<OfferEntity>,
    private evaluateService: EvaluateService,
    private candidateService: CandidateService,
    private cvService: CvService,
    private mailService: EmailService,
  ) {
    super(repository);
  }

  async create(payload: CreateResultsDto, user: UserIdentity): Promise<RoundResultEntity> {
    // FIXME: refactor create newResult
    const roundResultList = await this.repo.find(
      {
        where: {
          candidateId: payload.candidateId,
        },
        order: {
          createdAt: "DESC"
        }
      });

    //Round permission
    let mapRoundPermission = new Map();
    mapRoundPermission.set(RoundRecruitment.HR_ROUND, RolePerms.EVALUATE_HR_ROUND)
    mapRoundPermission.set(RoundRecruitment.PM_ROUND, RolePerms.EVALUATE_PM_ROUND)
    mapRoundPermission.set(RoundRecruitment.INTERVIEW_ROUND, RolePerms.EVALUATE_INTERVIEW_ROUND)
    mapRoundPermission.set(RoundRecruitment.OFFER_ROUND, RolePerms.EVALUATE_OFFER_ROUND)

    // HR Round
    let step = 1;

    // Passed HR Round
    if (roundResultList.length > 0) {
      step = roundResultList[0].step + 1;
    }
    const isCreate = checkUserRole(user, [mapRoundPermission.get(step)])
    if (!isCreate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_USER_ROLE_TO_EVALUATE_IN_ROUND);
    }

    const newResult = new RoundResultEntity();
    newResult.status = payload?.status;
    newResult.description = payload?.description;
    newResult.userId = user?.sub;
    newResult.cvId = payload?.cv;
    newResult.interviewId = payload?.interview;
    newResult.evaluates = payload.evaluates;
    newResult.candidateId = payload.candidateId;
    newResult.step = step;
    const savedRoundResult = await this.repository.save(newResult);

    if (newResult.interviewId && payload.evaluates && payload.evaluates.length > 0) {
      const createEvaluatePromises = [];
      payload.evaluates.forEach((evaluate) => {
        createEvaluatePromises.push(this.evaluateService.create(user, evaluate, savedRoundResult.id));
      });
      Promise.all(createEvaluatePromises);

      await this.interviewRepository.update(payload?.interview, { status: InterviewStatus.INTERVIEWED });
    }

    // Update Candidate Status
    await this.candidateService.updateStatus(payload.candidateId, payload.status);

    // Update CV to OPEN if candidate FAIL
    if (payload.status === RoundResultStatuses.FAIL) {
      const foundCv = await this.cvService.findOne(payload?.cv);
      if (foundCv) {
        foundCv.status = CV_STATUES.OPEN;
        this.cvRepository.save(foundCv);
      }

      if (payload?.interview && foundCv) {
        const candidate = await this.candidateService.findOne({ where: { id: payload?.candidateId }, relations: ['jobRequests'] });
        const dataEmail = [{
          to: foundCv?.email,
          type: EmailTypes.MAIL_RESULT_INTERVIEW,
          data: {
            name: foundCv?.name,
            jobInterview: candidate?.jobRequests?.name
          }
        }]
        await this.mailService.sendMail(dataEmail)
      }
    }

    if (payload?.interview && payload?.status === RoundResultStatuses.PASS) {
      await this.offerRepository.save({ candidateId: payload.candidateId, status: OfferStatuses.OFFERING })
    }

    return savedRoundResult
  }

  async detail(id: string) {
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const results = await this.repository.find({ where: { cvId: id } });
    const data = [];
    for (const result of results) {
      const user = users?.find(v => v?.id === result?.userId);
      if (user) {
        data.push({ ...user, status: result?.status, description: result?.description, date: result?.createdAt, step: result?.step, })
      }
    }
    return data;
  }
}
