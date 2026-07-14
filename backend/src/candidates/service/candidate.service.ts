import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CvEntity } from '@/entities/cv.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CreateCandidateDto } from '../dto';
import { STATUSCANDIDATE } from '@Constant/candidate';
import { CvService } from '@/cvs/services/cv.service';
import { CV_STATUES } from '@Constant/cv';
import { CBadRequestException } from '@Common/exception';
import { ErrorMessages } from '@Constant/error';
import { JobRequestEntity } from '@/entities/job-request.entity';

@Injectable()
export class CandidateService extends TypeOrmCrudService<CandidateEntity> {
  constructor(
    @InjectRepository(CandidateEntity)
    private repository: Repository<CandidateEntity>,
    @InjectRepository(CvEntity)
    private cvRepository: Repository<CvEntity>,
    @InjectRepository(JobRequestEntity)
    private jobRequestRepository: Repository<JobRequestEntity>,
    private cvService: CvService,
  ) {
    super(repository);
  }

  async detail(id: string) {
    const jobCvs = await this.repository.find({ where: { jobRequestId: id } })
    const cvs = await this.cvRepository.find();
    const data = [];
    for (const jobCv of jobCvs) {
      const dataCV = cvs?.find(v => v?.id === jobCv?.cvId);
      if (dataCV) {
        await data.push({ id: jobCv?.id, status: jobCv?.status, node: jobCv?.note, cv: { ...dataCV } })
      }
    }
    return data;
  }

  async create(payload: CreateCandidateDto) {
    const cvs = await this.cvRepository.find();
    const candidates = await this.repository.find({ where: { jobRequestId: payload?.jobRequestId } })
    let mapCv = new Map();
    let mapCandidate = new Map();
    for (const cv of cvs) {
      mapCv.set(`${cv?.id}`, cv)
    }
    for(const candidate of candidates){
      mapCandidate.set(`${candidate?.cvId}`,candidate);
    }
    for (const cvId of payload?.cvIds) {
      if(mapCandidate.get(cvId)){
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_WITH_DUPLICATE_CV)
      }
      if (mapCv.get(cvId)?.status === CV_STATUES.ON_JOB) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_WITH_CV_ON_JOB)
      }
    }

    const status = STATUSCANDIDATE.NEW;
    let createCandidates = [];
    if (payload?.cvIds && payload?.cvIds.length > 0) {
      for (const cvId of payload?.cvIds) {
        createCandidates.push({ cvId: cvId, jobRequestId: payload?.jobRequestId, status: status, note: payload?.note })
        const foundCv = await this.cvService.findOne(cvId);
        if (foundCv) {
          foundCv.status = CV_STATUES.ON_JOB;
          this.cvRepository.save(foundCv);
        }
      }
    }
    return await this.repository.save(createCandidates);
  }

  async updateStatus(id: string, status: string) {
    const foundCandidate = await this.repository.findOne({ id });
    foundCandidate.status = status;
    return this.repository.save(foundCandidate);
  }
}
