import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CBadRequestException } from '@Common/exception';
import { UserEntity } from '@/entities/user.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { checkUserRole } from '@Util/checkrole';
import { RolePerms } from '@Constant/role';
import { OfferEntity } from '@/entities/offer.entity';
import { CvEntity } from '@/entities/cv.entity';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { RoundResultStatuses } from '@Constant/roundResult';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { EmailService } from '@/email/services/email.services';
import * as bcrypt from 'bcrypt';
import { USER_SALT_PASSWORD } from '@Constant/user';
import { RoleEntity } from '@/entities/role.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ContractCode } from '@Constant/contract';
import { add } from 'date-fns';
import { StatusContract } from '@Constant/type-employee';
import { OfferStatuses } from '@Constant/offer';
import { OnboardEntity } from '@/entities/onboard.entity';
import { OnboardStatus } from '@Constant/onboard';
import { _removeSign } from '@Common/util/string';

@Injectable()
export class OfferService extends TypeOrmCrudService<OfferEntity> {
  constructor(
    @InjectRepository(OfferEntity)
    private repository: Repository<OfferEntity>,
    @InjectRepository(CvEntity)
    private cvRepository: Repository<CvEntity>,
    @InjectRepository(RoundResultEntity)
    private roundResultRepository: Repository<RoundResultEntity>,
    @InjectRepository(CandidateEntity)
    private candidateRepository: Repository<CandidateEntity>,
    @InjectRepository(EvaluateEntity)
    private evaluateRepository: Repository<EvaluateEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private roleRepository: Repository<RoleEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,
    @InjectRepository(OnboardEntity)
    private onboardRepository: Repository<OnboardEntity>,
    private mailService: EmailService,

  ) {
    super(repository);
  }

  async getOffers() {
    const cvs = await this.cvRepository.find();
    const roundResults = await this.roundResultRepository.find();
    const offers = await this.repository.find();
    const candidates = await this.candidateRepository.find();

    let mapCv = new Map();
    let mapCandidate = new Map();

    //mapCv {'cvId':{cvData}}
    for (const cv of cvs) {
      mapCv.set(`${cv?.id}`, cv)
    }
    //mapCv {'candidateId':{cvData}}
    for (const candidate of candidates) {
      mapCandidate.set(`${candidate?.id}`, mapCv.get(candidate?.cvId));
    }

    let listOffer = [];
    for (const offer of offers) {
      listOffer.push({ ...offer, cv: mapCandidate.get(offer.candidateId) });
    }
    return { data: listOffer };
  }

  async getOfferEvaluate(id: string) {
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const offer = await this.repository.findOne({ where: { id } });
    const roundResults = await this.roundResultRepository.find({ relations: ['interview'] });
    const evaluates = await this.evaluateRepository.find({ relations: ['roundResult', 'evaluateType'] });
    const userMap = new Map();
    for (const user of users) {
      userMap.set(`${user?.id}`, user?.username)
    }
    let rs = {};
    for (const roundResult of roundResults) {
      if (roundResult?.candidateId === offer?.candidateId && roundResult?.interviewId) {
        const { description, status, interview, createdAt } = roundResult;
        const eva = evaluates.filter(evaluate => evaluate?.roundResult?.id === roundResult?.id).map(v => {
          const { id, score, userId } = v
          return { id, score, userId, name: v?.evaluateType?.name }
        });
        rs = { description, status, createdAt, interview, name: userMap.get(roundResult?.userId), evaluates: eva }
        break;
      }
    }
    return rs;
  }

  async getOfferDetail(id: string) {
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const offer = await this.repository.findOne({ where: { id } });
    const candidate = await this.candidateRepository.findOne({ where: { id: offer?.candidateId }, relations: ['cv', 'jobRequests'] });
    const roundResults = await this.roundResultRepository.find({ relations: ['interview'] });
    const evaluates = await this.evaluateRepository.find({ relations: ['roundResult'] });
    const userMap = new Map();
    for (const user of users) {
      userMap.set(`${user?.id}`, user?.username)
    }
    let rs = {};
    const listRoundResult = roundResults.filter(round => round?.candidateId === offer?.candidateId).map(v => {
      return { ...v, evaluatorName: userMap.get(v?.userId) }
    })
    rs = {
      ...offer,
      roundResult: listRoundResult,
      cv: candidate?.cv,
      jobName: candidate?.jobRequests?.name
    }
    return rs;
  }

  async updateOfferStatus(id: string, payload: any, user: UserIdentity) {
    const offer = await this.repository.findOne({ where: { id } })
    const candidate = await this.candidateRepository.findOne({ where: { id: offer?.candidateId }, relations: ['cv', 'jobRequests'] });
    const isUpdate = checkUserRole(user, [RolePerms.EVALUATE_OFFER_ROUND, RolePerms.CREATE_UPDATE_OFFER])
    if (!isUpdate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_USER_ROLE_TO_EVALUATE_IN_ROUND);
    }
    if (!offer || offer.status === OfferStatuses.OFFERED || offer?.status === OfferStatuses.REJECT) {
      throw new CBadRequestException(ErrorMessages.INVALID_OFFER_STATUS);
    }
    if (payload?.status && payload?.status === OfferStatuses.OFFERED) {
      await this.onBoard(id, user);
    }
    if (payload?.status && payload?.status === OfferStatuses.REJECT) {
      await this.roundResultRepository.save({
        status: RoundResultStatuses.FAIL,
        description: 'Reject Offer',
        userId: user.sub,
        cvId: candidate?.cv?.id,
        candidateId: candidate?.id,
        step: 4
      })
    }
    await this.repository.save({ id, status: payload?.status })
  }

  async onBoard(id: string, userI: UserIdentity) {
    const users = await this.userRepository.find({ withDeleted: true })
    const offer = await this.repository.findOne({ where: { id } })
    const candidate = await this.candidateRepository.findOne({ where: { id: offer?.candidateId }, relations: ['cv', 'jobRequests'] });
    const roleMember = await this.roleRepository.findOne({ where: { name: 'Member' } })
    const contractProbationary = await this.contractRepository.findOne({ where: { code: ContractCode.HDTV } })
    const userMap = new Map();
    let username = '';
    let password = ''
    if (candidate?.cv?.email && users.find(v => v?.email === candidate?.cv?.email)) throw new CBadRequestException(ErrorMessages.CANT_NOT_CREATE_USER_WITH_EMAIL_DUPLICATE)

    for (const user of users) {
      userMap.set(`${user?.username}`, user)
    }

    //create username
    const strName = _removeSign(candidate?.cv?.name)?.toLocaleLowerCase();
    const listWord = strName.split(" ");
    if (listWord && listWord.length > 0) {
      username = listWord[listWord.length - 1];
      for (let i = 0; i < listWord.length - 1; i++) {
        username = username + listWord[i][0];
      }
    }
    let count = 1;
    let checkUsername = username;
    while (userMap.get(username.toLocaleLowerCase())) {
      username = checkUsername + count;
      count++
    }
    username = checkUsername + ((count - 1) === 0 ? "" : (count - 1));
    if (username && username !== '') {
      const lowerUsername = username.split('').map(v => v.toLocaleLowerCase()).join('');
      password = bcrypt.hashSync(`${lowerUsername}@123`, USER_SALT_PASSWORD);
    }

    const userCreateContract = await this.userRepository.save({
      username,
      password,
      email: candidate?.cv?.email,
      fullname: candidate?.cv?.name,
      departmentId: candidate?.jobRequests?.departmentId,
      contractId: contractProbationary?.id,
      roleId: roleMember?.id,
      address: candidate?.cv?.address,
      entryDate: new Date(),
    })
    await this.contractHistoryRepository.save(this.__autoCreateContractProbationary(userCreateContract, contractProbationary));
    await this.onboardRepository.save({ candidateId: candidate?.id, status: OnboardStatus.ONBOARD, startAt: null, endAt: null })
    await this.roundResultRepository.save({
      status: RoundResultStatuses.PASS,
      description: 'Pass Offer',
      userId: userI.sub,
      cvId: candidate?.cv?.id,
      candidateId: candidate?.id,
      step: 4
    })
    return userCreateContract;
  }

  async sendMail(data: any) {
    await this.mailService.sendMail(data);
  }

  __autoCreateContractProbationary(user: UserEntity, contract: ContractEntity) {
    const startContractProbationary = new Date();
    startContractProbationary.setHours(0);
    startContractProbationary.setMinutes(0);
    startContractProbationary.setSeconds(0);
    let endContractProbationary = add(new Date(), { months: 2 })
    endContractProbationary.setHours(23);
    endContractProbationary.setMinutes(59);
    endContractProbationary.setSeconds(59);
    const contractProbationary: ContractHistoryEntity = {
      userId: user?.id,
      username: user?.username,
      status: StatusContract.PROBATIONARY_STAFF,
      contractId: contract?.id,
      isActive: true,
      isPlusOffDay: false,
      startAt: startContractProbationary,
      endAt: endContractProbationary,
    }
    return contractProbationary;
  }

}
