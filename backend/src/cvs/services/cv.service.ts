import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CBadRequestException } from '@Common/exception';
import { CvEntity } from '@/entities/cv.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { skills } from '../data/skill';
import { UserEntity } from '@/entities/user.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CreateCvDto } from '../dto';
import { CvSkillEntity } from '@/entities/cv-skill.entity';
import { CvHistoryEntity } from '@/entities/cv-histories.entity';
import { FilesService } from '@/files/services/files.service';
import * as path from 'path';
import { CV_STATUES } from '@Constant/cv';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { _removeSign } from '@Util/string';

export interface UserIdAndName {
  id?: string;
  username?: string;
  roleId?: number;
}

export interface CvName {
  id: string;
  name: string;
}
@Injectable()
export class CvService extends TypeOrmCrudService<CvEntity> {
  constructor(
    @InjectRepository(CvEntity)
    private repository: Repository<CvEntity>,
    @InjectRepository(SkillEntity)
    private skillRepository: Repository<SkillEntity>,
    @InjectRepository(CvSkillEntity)
    private cvSkillRepository: Repository<CvSkillEntity>,
    @InjectRepository(CvHistoryEntity)
    private cvHistoryRepository: Repository<CvHistoryEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(RoundResultEntity)
    private roundResultRepository: Repository<RoundResultEntity>,
    @InjectRepository(JobRequestEntity)
    private jobRequestRepository: Repository<JobRequestEntity>,
    private filesService: FilesService,
  ) {
    super(repository);
  }

  async dumpSkills() {
    const count = await this.skillRepository.count();
    if (count == 0) {
      await this.skillRepository.insert(skills);
    }
  }

  async createCV(user: UserIdentity, payload: CreateCvDto) {
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const listCV = await this.repository.find();
    const listSkill = await this.skillRepository.find();

    if (payload && payload?.email && listCV.find(v => v?.email === payload?.email)) throw new CBadRequestException(ErrorMessages.HAVE_EMAIL);
    if (payload && !payload?.cvs) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_FILE_CV_PDF);

    let createSkills = [];
    let createWorkHistory = [];
    const stringName = _removeSign(payload?.name);
    let username = this._createUsername(stringName.toLocaleLowerCase(), users);
    let code = this._createCode(listCV);
    const create_date = payload?.create_date ? new Date(payload?.create_date) : new Date();
    const birthday = payload?.birthday ? new Date(payload?.birthday) : new Date();
    const fileCV: any = payload?.cvs;
    const cvs = fileCV ? fileCV.map((v: any) => v?.response?.url || v?.url) : null;
    if (cvs && cvs.length > 0) await this.filesService.updateUsed(cvs, true);
    const fileCertificaties: any = payload?.certificaties;
    const certificaties = fileCertificaties ? fileCertificaties.map((v: any) => v?.response?.url || v?.url) : null;
    if (certificaties && certificaties.length > 0) await this.filesService.updateUsed(certificaties, true);
    const status = CV_STATUES.OPEN;
    const newCv = await this.repository.save({ code, username, create_date, name: payload?.name, phone: payload?.phone, birth_day: payload?.birth_day, birth_month: payload?.birth_month, birth_year: payload?.birth_year, email: payload?.email, job: payload?.job, level: payload?.level, note: payload?.note, position: payload?.position, origin: payload?.origin, referral: payload?.referral, importer: payload?.importer, cvs: cvs, certificaties: certificaties, status: status })

    if (payload?.skills && payload?.skills.length > 0) {
      for (const skillId of payload?.skills) {
        const skill = listSkill.find(v => v?.id === skillId);
        createSkills.push({ cvId: newCv?.id, skillId: skill?.id, code: skill?.code })
      }
    }
    if (!payload?.cvHistory && payload?.cvHistory.length > 0) {
      for (const work of payload?.cvHistory) {
        let { companyName, startWorkDay, entryDate, note, group } = work
        createWorkHistory.push({ companyName, startWorkDay, entryDate, note, group, cvHistory: newCv?.id })
      }
      await this.cvHistoryRepository.save(createWorkHistory);
    }
    await this.cvSkillRepository.save(createSkills);
    return newCv;
  }

  async updateCV(id: string, payload?: CreateCvDto) {
    const cv = await this.repository.findOne({ where: { id: id } })
    const cvHistory = await this.cvHistoryRepository.find({ where: { cv: id } })
    const cvSkill = await this.cvSkillRepository.find({ where: { cvId: id } })
    const users = await this.userRepository.find({ select: ['id', 'username'] })
    const listCV = await this.repository.find();
    const listSkill = await this.skillRepository.find();
    let createSkills = [];
    let createWorkHistory = [];

    if (payload && payload?.email && listCV.find(v => v?.email === payload?.email && v?.id != id)) throw new CBadRequestException(ErrorMessages.HAVE_EMAIL);
    let username;
    if (payload?.name && payload?.name?.length > 0) {
      const stringName = _removeSign(payload?.name);
      username = this._createUsername(stringName.toLocaleLowerCase(), users);
    }
    const create_date = payload?.create_date ? new Date(payload?.create_date) : new Date();
    const birthday = payload?.birthday ? new Date(payload?.birthday) : new Date();
    const currentFiles: any = cv?.cvs;
    const fileCV: any = payload?.cvs;
    const cvs = fileCV ? fileCV.map((v: any) => v?.response?.url || v?.url || v) : null;
    if (currentFiles && currentFiles.length > 0) {
      const filesNotUse = currentFiles.filter((v: any) => !(cvs.includes(v)));
      await this.filesService.updateUsed(filesNotUse, false);
    }
    if (cvs && cvs.length > 0) await this.filesService.updateUsed(cvs, true);

    const removeCvHistory = cvHistory.map(v => { return v?.id });
    const removeCvSkill = cvSkill.map(v => { return v?.id });
    const fileCertificaties: any = payload?.certificaties;
    const certificaties = fileCertificaties ? fileCertificaties.map((v: any) => v?.response?.url || v?.url || v) : null;
    if (fileCertificaties && fileCertificaties.length > 0) {
      const filesCertificatiesNotUse = fileCertificaties.filter((v: any) => !(certificaties.includes(v?.response?.url)));
      await this.filesService.updateUsed(filesCertificatiesNotUse, false);
    }
    if (certificaties && certificaties?.length > 0) await this.filesService.updateUsed(certificaties, true);

    const updateCv = await this.repository.update(id, { id: id, code: payload?.code, username, create_date, name: payload?.name, phone: payload?.phone, email: payload?.email, birth_day: payload?.birth_day, birth_month: payload?.birth_month, birth_year: payload?.birth_year, job: payload?.job, level: payload?.level, note: payload?.note, position: payload?.position, origin: payload?.origin, referral: payload?.referral, cvs: cvs, certificaties: certificaties })

    if (payload?.skills && payload?.skills?.length > 0) {
      for (const skillId of payload?.skills) {
        const skill = listSkill.find(v => v?.id === skillId);
        if (skill) {
          createSkills.push({ cvId: id, skillId: skill?.id, code: skill?.code })
        } else {
          const getSkillID = cvSkill.find(v => v?.id === skillId);
          createSkills.push({ cvId: id, skillId: getSkillID?.skillId, code: getSkillID?.code })
        }
      }
    }
    if (!payload?.cvHistory && payload?.cvHistory?.length > 0) {
      for (const work of payload?.cvHistory) {
        let { companyName, startWorkDay, entryDate, note, group } = work
        createWorkHistory.push({ companyName, startWorkDay, entryDate, note, group, cvHistory: id })
      }
    }
    await this.cvSkillRepository.softDelete({ id: In(removeCvSkill) })
    await this.cvHistoryRepository.softDelete({ id: In(removeCvHistory) })
    await this.cvSkillRepository.save(createSkills);
    await this.cvHistoryRepository.save(createWorkHistory);
    return updateCv;
  }

  _createUsername(str: string, listCV: CvEntity[]) {
    const listWord = str.split(" ");
    let username = '';
    if (listWord && listWord.length > 0) {
      username = listWord[listWord.length - 1];
      for (let i = 0; i < listWord.length - 1; i++) {
        username = username + listWord[i][0];
      }
    }
    let count = 1;
    let checkUsername = username;
    while (listCV.find(v => v?.username.toLocaleLowerCase() === username.toLocaleLowerCase())) {
      username = checkUsername + count;
      count++
    }
    username = checkUsername + ((count - 1) === 0 ? "" : (count - 1));
    return username;
  }

  _createCode(cvs: CvEntity[]) {
    let codeNumber = cvs ? cvs.length : 1;
    let code = `CAN${codeNumber}`
    while (cvs.find(v => v?.code === code)) {
      codeNumber += 1;
      code = `CAN${(codeNumber)}`
    }
    return code;
  }


  async getUsers() {
    const users = await this.userRepository.find()
    const dataResult: UserIdAndName[] = [];
    users.forEach(item => {
      const user: UserIdAndName = { id: item?.id, username: item?.username, roleId: item?.roleId };
      dataResult.push(user);
    });
    return dataResult;
  }

  async importFileCv(file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype) || fileExt !== '.xlsx') {
      return false;
    }

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      raw: false,
    });

    const cvInData = await this.repo.find();
    const cvList: CreateCvDto[] = [];
    const listCvUpdate: CvEntity[] = [];
    const listSkill = await this.skillRepository.find();
    let createSkills = [];

    data.forEach(async item => {
      if (item['Code'] !== 'Code' && item['Code']) {
        let haveCv = false;

        for (const itemCv of cvInData) {
          if (itemCv.code.toLocaleLowerCase() === item['Code'].toLocaleLowerCase()) {
            haveCv = true;
            if (item['Entity']) {
              const company = item['Entity'];
              listCvUpdate.push({ ...itemCv, });
            }
            break;
          }
        }
        const cv: CreateCvDto = new CreateCvDto();
        cv.code = item['Code']?.trim();
        if (item['DOB']) {
          const listNumber = item['DOB']?.trim().split('/');
          const month = parseInt(listNumber[0], 10);
          const day = parseInt(listNumber[1], 10);
          const year = parseInt(listNumber[2], 10);
          if (year == undefined) {
            cv.birth_day = 0;
            cv.birth_month = day;
            cv.birth_year = month;
          } else {
            cv.birth_day = day;
            cv.birth_month = month;
            cv.birth_year = year;
          }
        }

        if (item['Tel']) {
          cv.phone = item['Tel'];
        }

        if (item['Email']) {
          cv.email = item['Email'];
        }

        if (item['SNS Link']) {
          cv.linkContact = item['SNS Link'];
        }

        if (item['Name']) {
          cv.name = item['Name'];
        }

        if (item['RECCER input']) {
          cv.importer = item['RECCER input'];
        }

        if (item['Source']) {
          cv.origin = item['Source'];
        }

        if (item['GTUV Name']) {
          cv.referral = item['GTUV Name'];
        }

        if (item['Location']) {
          cv.address = item['Location'];
        }

        if (item['Contact Date']) {
          cv.contactDate = item['Contact Date'];
        }

        if (item['STT']) {
          cv.note = item['STT'];
        }

        if (item['Link CV']) {
          cv.linkCv = item['Link CV'];
        }

        if (!item['Status']) {
          cv.status = CV_STATUES.OPEN;
        }
        let skillImport: SkillEntity;

        if (!haveCv) {
          const nameSkill = item['Skill']?.trim();
          const cvImport = await this.repository.save(cv);
          let skillId: string;
          if (item['Skill']) {
            const skill = item['Skill']?.trim();
            const nameSkill = listSkill.find(v => v?.name === skill);
            if (!nameSkill) {
              skillImport = await this.skillRepository.save({ name: skill, code: skill, job: 'Developer' });
              skillId = skillImport.id;
            } else {
              skillId = nameSkill.id;
            }
          }
          const cvSkillImport = await this.cvSkillRepository.save({ cvId: cvImport?.id, skillId: skillId, code: nameSkill })
        }
      }
    });
  }

  async cvDetails(id: string) {
    const foundCv: any = await this.repo.findOne({
      where: {
        id
      },
      relations: ['candidates', 'interviews'],
    });
    const roundResults = await this.roundResultRepository.find();
    const evaluates = await this.userRepository.find();
    const jobRequests = await this.jobRequestRepository.find();
    let jobMap = new Map();
    for(const jobRequest of jobRequests){
      jobMap.set(`${jobRequest?.id}`,jobRequest?.name)
    }
    if (foundCv) {
      const { candidates }: any = foundCv;
      for (const candidate of candidates) {
        const listRoundResult: any = roundResults.filter(v => v?.candidateId === candidate.id);
        for (const roundResult of listRoundResult) {
          roundResult.evaluatorName = evaluates.find(v => v?.id === roundResult.userId)?.username;
        }
        candidate.jobName = jobMap.get(candidate?.jobRequestId)
        candidate.roundResults = listRoundResult;
      }
    }
    return foundCv;
  }

}
