import { MAX_OFF_DAYS_IN_YEAR, UserContract, UserHistoryTypes } from '@Constant/user';
import { FileEntity } from '@/entities/file.entity';
import { UserEntity } from '@/entities/user.entity';
import { FilesService } from '@/files/services/files.service';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { add, addDays, differenceInBusinessDays, differenceInDays, endOfDay, endOfMonth, endOfYear, getYear, isBefore, startOfDay, startOfMonth, startOfYear, sub } from 'date-fns';
import { Between, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import * as fs from 'fs';
import { ConfigService } from '@nestjs/config';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { StatusContract } from '@Constant/type-employee';
import { ContractService } from '@/contract/services/contracts.service';
import { RequestEntity } from '@/entities/request.entity';
import { RequestStatuses, RequestTypes } from '@Constant/request';
import { ReasonLeaveCodes } from '@Constant/reason';
import { UserHistoryEntity } from '@/entities/user-history.entity';
import { BackupOffDayEntity } from '@/entities/backup-off-day.entity';
import { TimekeepingErrorService } from '@/timekeeping-errors/services/timekeeping-errors.service';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { DATE_CLOSE_TIMEKEEPING } from '@Constant/timekeeping-error';
import { isSameDay, isValidJson } from '@Common/util';

const MORE_THAN_HALF_WORK = 11;
const ONE_AND_A_HALF_WORK = 33;
@Injectable()
export class JobsService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(FileEntity)
    private fileRepository: Repository<FileEntity>,
    @InjectRepository(ContractHistoryEntity)
    private userContractRepository: Repository<ContractHistoryEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(UserHistoryEntity)
    private userHistoryRepository: Repository<UserHistoryEntity>,
    @InjectRepository(BackupOffDayEntity)
    private backupOffDayRepository: Repository<BackupOffDayEntity>,
    private fileService: FilesService,
    private configService: ConfigService,
    private contractService: ContractService,
    private timeKeepingErrorService: TimekeepingErrorService,
  ) { }

  private readonly logger = new Logger(JobsService?.name);

  @Cron(CronExpression.EVERY_DAY_AT_11PM)
  async handleSchedulePlusOffDayEveryMonth() {
    const contractNotPlusOffDay = [
      UserContract.CTV.toString(),
      UserContract.HDTV.toString(),
      UserContract.HDCT_2_NAM.toString(),
      UserContract.HDKXDTH.toString()
    ]
    const currentDate = new Date();
    const startMonth = startOfMonth(currentDate);
    const endMonth = endOfMonth(currentDate);
    const endDay = endOfDay(currentDate);
    const workDayInMonth = differenceInBusinessDays(addDays(endMonth, 1), startMonth);
    const actualDays = differenceInBusinessDays(addDays(endDay, 1), startMonth);
    const halfWorkDayInMonth = Math.floor(workDayInMonth / 2);
    const listContract = await this.contractService.find();
    const listContractNotCTVOrHDTV = listContract.filter(v => v?.code && !contractNotPlusOffDay.includes(v.code)).map(({ id }) => id);
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startMonth),
        endAt: LessThanOrEqual(endMonth),
        status: RequestStatuses.APPROVED,
        type: RequestTypes.LEAVE,
      },
      relations: ['reason', 'project']
    });
    const userHistories = await this.userHistoryRepository.find({
      where: {
        type: UserHistoryTypes.PLUS_OFF_DAYS_EVERY_MONTH,
        createdAt: Between(startMonth, endMonth)
      }
    })
    const contractHistories = await this.userContractRepository.find({
      where: {
        isActive: true,
        contractId: In(listContractNotCTVOrHDTV),
        startAt: LessThanOrEqual(endMonth),
        endAt: MoreThanOrEqual(startMonth),
      }
    })
    const users: UserEntity[] = await this.userRepository.find({ where: { isActive: true } });
    const leaveUnpaidReason = [
      ReasonLeaveCodes.WITHOUT_PAY_LEAVE.toString(),
      ReasonLeaveCodes.SICK_LEAVE,
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.MATERNITY_LEAVE,
    ]
    const promises = [];
    const userHistoriesPromises = [];
    for (const user of users) {
      let totalLeave = 0;
      const { id, username } = user;
      let workDays = 0;
      const contractUsers = contractHistories.filter(v => v?.userId === id);
      for (const contractUser of contractUsers) {
        const startAt = (new Date(contractUser?.startAt).getTime() < startMonth.getTime()) ? startMonth : new Date(contractUser.startAt);
        const endAt = (!contractUser?.endAt || new Date(contractUser?.endAt).getTime() > endMonth.getTime()) ? endMonth : new Date(contractUser.endAt);
        workDays += differenceInBusinessDays(addDays(endAt, 1), startAt)
      }
      const isHadContract = contractHistories.some(v => v?.userId === id);
      const hadPlusOffDayHistory = userHistories.find(v => v?.userId === id);
      requests.filter(request => id === request?.userId && leaveUnpaidReason.includes(request?.reason?.code)).forEach(leave => { totalLeave += leave?.days });
      const actualWorkDayInMonthByContract = workDays - totalLeave;
      const actualWorkDayInMonth = actualDays - totalLeave;
      if (actualWorkDayInMonth > halfWorkDayInMonth && actualWorkDayInMonthByContract > halfWorkDayInMonth && !hadPlusOffDayHistory && isHadContract) {
        const offDays = user?.offDays + 1;
        const dataUserHistory = { ...user };
        promises.push(this.userRepository.update(id, { offDays }));
        userHistoriesPromises.push(this.userHistoryRepository.save({ userId: id, username, type: UserHistoryTypes.PLUS_OFF_DAYS_EVERY_MONTH, data: JSON.stringify(dataUserHistory) }))
      }
    };
    const CCU = 10;
    const round = Math.ceil(userHistoriesPromises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(userHistoriesPromises.splice(0, CCU))
      await Promise.all(promises.splice(0, CCU))
    }
    this.logger.debug('handleSchedulePlusOffDayEveryMonth => Called update offDays each user every month');
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleScheduleDeleteFileEvery15Days() {
    const dir = this.configService.get('app.uploadDir');
    const listFiles: FileEntity[] = await this.fileRepository.find({ where: { used: false } });
    const raws = listFiles.filter(v => differenceInDays(new Date(), new Date(v?.updatedAt)) >= 15).map(({ url }) => url);
    raws.map(v => (fs.rmSync(`${dir}/${v?.split('/')[3]}/${v?.split('/').pop()}`)));
    if (raws && raws.length > 0) await this.fileRepository.delete({ url: In(raws) });
    this.logger.debug('handleScheduleDeleteFileEvery15Days => Called delete files each 15 days with used false');
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleSchedulePlusOffDayForUser() {
    let contractNotOFFs: ContractHistoryEntity[] = [];
    let contractOFFs: ContractHistoryEntity[] = [];
    const userPromises = [];
    const contractNotOFFsPromises = [];
    const contractOFFsPromises = [];
    const userContracts = await this.userContractRepository.find({ where: { isPlusOffDay: false, isActive: true } });
    const users = await this.userRepository.find({ where: { isActive: true } });
    if (userContracts && userContracts.length > 0) {
      userContracts?.map((v: ContractHistoryEntity) => {
        if (v?.startAt && v?.endAt && v?.status !== StatusContract.OFFICIAL_STAFF) {
          contractNotOFFs.push(v);
        }
        if (v?.startAt && v?.status === StatusContract.OFFICIAL_STAFF) {
          contractOFFs.push(v);
        }
      });
    }
    if (contractNotOFFs && contractNotOFFs.length > 0 && contractOFFs && contractOFFs.length > 0) {
      contractNotOFFs.forEach(async contractNotOFFs => {
        contractOFFs.forEach(async contractOFF => {
          if (contractNotOFFs?.username === contractOFF?.username) {
            const user = users.find(user => user?.username.trim().toLocaleLowerCase() === contractOFF?.username.trim().toLocaleLowerCase());
            const actualDays = differenceInBusinessDays(addDays(contractNotOFFs?.endAt, 1), contractNotOFFs?.startAt);
            let offDays = 0;

            if (actualDays >= ONE_AND_A_HALF_WORK
              && isBefore(new Date(contractOFF?.startAt), new Date())
              && getYear(new Date(contractOFF?.startAt)) === getYear(new Date())
            ) {
              offDays = user?.offDays + 2;
            } else {
              offDays = user?.offDays + 1;
            }
            if (user && offDays > 0) {
              userPromises.push(this.userRepository.update(user?.id, { offDays, startWorkDay: contractOFF?.startAt }))
              contractOFFsPromises.push(this.userContractRepository.update(contractOFF?.id, { isPlusOffDay: true }))
              contractNotOFFsPromises.push(this.userContractRepository.update(contractNotOFFs?.id, { isPlusOffDay: true }))
            }
          }
        });
      });
    }
    const CCU = 10;
    const round = Math.ceil(userPromises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(userPromises.splice(0, CCU))
      await Promise.all(contractOFFsPromises.splice(0, CCU))
      await Promise.all(contractNotOFFsPromises.splice(0, CCU))
    }
    this.logger.debug('handleSchedulePlusOffDayForUser => Called plus off day for user if from PRO up OFF');
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleSchedulePlusOffDayForTwoYearContract() {
    const currentDate = new Date();
    const startYear = startOfYear(currentDate);
    const endYear = endOfYear(currentDate);
    const users: UserEntity[] = await this.userRepository.find({ where: { isActive: true } });
    const listContract = await this.contractService.find();
    const listContractHD2NAM = listContract.filter(v => v?.code === UserContract.HDCT_2_NAM || v?.code === UserContract.HDKXDTH).map(({ id }) => id);
    const listUserContracts = await this.userContractRepository.find({ where: { isActive: true, contractId: In(listContractHD2NAM) } });
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startYear),
        endAt: LessThanOrEqual(endYear),
        status: RequestStatuses.APPROVED,
        type: RequestTypes.LEAVE,
      },
      relations: ['reason', 'project']
    });
    const promises = [];
    for (const user of users) {
      const userContracts = listUserContracts.filter(v => v?.userId === user?.id && v?.startAt.getTime() <= currentDate.getTime() && (!v?.endAt || v?.endAt.getFullYear() >= currentDate.getFullYear()));
      const userAnnualLeaves = requests.filter(r => r?.userId === user?.id && r?.reason?.code === ReasonLeaveCodes.ANNUAL_LEAVE);
      let totalLeaveDays = 0;
      if (userAnnualLeaves && userAnnualLeaves.length > 0) {
        for (const userAnnualLeave of userAnnualLeaves) {
          totalLeaveDays += userAnnualLeave?.days;
        }
      }
      if (userContracts && userContracts.length > 0) {
        const offDays = MAX_OFF_DAYS_IN_YEAR - totalLeaveDays;
        if (offDays !== user?.offDays) promises.push(this.userRepository.update(user?.id, { offDays }))
      }
    }
    const CCU = 10;
    const round = Math.ceil(promises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(promises.splice(0, CCU))
    }
    this.logger.debug('handleSchedulePlusOffDayForTwoYearContract => Called plus off day for user if has two years contract');
  }

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async handleResetReserveOffDay() {
    const currentDate = new Date();
    const users: UserEntity[] = await this.userRepository.find({ where: { isActive: true } });
    let promises = [];
    for (const user of users) {
      const expiresAt = user?.expiresAt ? new Date(user.expiresAt) : null;
      if (expiresAt && expiresAt?.getFullYear() === currentDate.getFullYear() && expiresAt?.getMonth() <= currentDate.getMonth()) {
        promises.push(this.userRepository.update(user?.id, { reserveOffDays: 0, reserveOffOtDays: 0, expiresAt: null }))
      }
    }
    const CCU = 10;
    const round = Math.ceil(promises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(promises.splice(0, CCU))
    }
    this.logger.debug('handleResetReserveOffDay => Called reset reserve off day for user in month');
  }

  @Cron("0 0 1 1 *")
  async handleResetOffDayInStartYear() {
    const users = await this.userRepository.find();
    const userHistories = []
    const promises = []
    for (const user of users) {
      const expiresAt = user?.expiresAt ? new Date(user.expiresAt) : null;
      const userHistory = { userId: user?.id, username: user?.username, type: UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY, data: JSON.stringify(user) };
      userHistories.push(this.userHistoryRepository.save(userHistory))
      if (expiresAt) {
        const reserveOffDays = user?.reserveOffDays;
        const reserveOffOtDays = user?.offOtDays;
        promises.push(this.userRepository.update(user.id, { offDays: 0, offOtDays: 0, reserveOffDays, reserveOffOtDays }))
      } else {
        promises.push(this.userRepository.update(user.id, { offDays: 0, offOtDays: 0 }))
      }
    }
    const CCU = 10;
    const round = Math.ceil(userHistories.length / CCU);
    let startAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    for (let i = 0; i < round; i++) {
      await Promise.all(userHistories.splice(0, CCU))
      await Promise.all(promises.splice(0, CCU))
    }
    let endAt = add(new Date(), { seconds: 1 }).toISOString().slice(0, 19).replace('T', ' ');
    await this.backupOffDayRepository.save({ startAt, endAt });
    this.logger.debug('handleResetOffDayInStartYear => Called reset off day for user in January');
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleAutoCreateRequestForTimekeepingError() {
    const sleep = (ms) => {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
    const timeSleep = 5000;
    const currentDate = new Date();
    const dataDateCloseTimekeeping =  await this.redis.get(DATE_CLOSE_TIMEKEEPING);
    const dateCloseTimekeeping = dataDateCloseTimekeeping ? new Date(dataDateCloseTimekeeping) : startOfDay(endOfMonth(new Date()));
    if(isSameDay(currentDate,dateCloseTimekeeping) && currentDate.getHours() === dateCloseTimekeeping.getHours()){
      await this.timeKeepingErrorService.autoCreateRequest(dateCloseTimekeeping);
      await sleep(timeSleep);
      await this.timeKeepingErrorService.createRequestErrorTimekeeping();
      this.logger.debug('handleAutoCreateRequestForTimekeepingError => Called create request for timekeepingError in month');
    }
  }
}
