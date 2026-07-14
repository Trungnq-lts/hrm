import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CreateOnboardDto, UpdateOnboardDto } from '../dto';
import { OnboardEntity } from '@/entities/onboard.entity';
import { CvEntity } from '@/entities/cv.entity';
import { OnboardStatus } from '@Constant/onboard';

@Injectable()
export class OnboardService extends TypeOrmCrudService<OnboardEntity> {
  constructor(
    @InjectRepository(OnboardEntity)
    private repository: Repository<OnboardEntity>,
    @InjectRepository(CandidateEntity)
    private candidateRepository: Repository<CandidateEntity>,
    @InjectRepository(CvEntity)
    private cvRepository: Repository<CvEntity>,
  ) {
    super(repository);
  }

  async getOnboards() {
    const cvs = await this.cvRepository.find();
    const onboards = await this.repository.find();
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

    let listOnboard = [];
    for (const onboard of onboards) {
      listOnboard.push({ ...onboard, cv: mapCandidate.get(onboard.candidateId) });
    }
    return { data: listOnboard };
  }

  async updateOnboard(id: string, payload: UpdateOnboardDto) {
    await this.repository.update(id, { id: id, status: payload?.status, startAt: payload?.startAt, endAt: payload?.endAt, probationary: payload?.probationary })
  }

  async createOnboard(payload: CreateOnboardDto) {
    await this.repository.save({ candidateId: payload.candidateId, status: OnboardStatus.ONBOARD, startAt: null, endAt: null })
  }
}
