import { ErrorMessages } from '@Constant/error';
import { CBadRequestException } from '@Common/exception';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { UserEntity } from '@/entities/user.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { Workbook, Worksheet } from 'exceljs';
import { Repository } from 'typeorm';
import { CreateTypeEmployee, ImportTypeEmployee, UpdateActiveContract, UpdateTypeEmployee } from '../dto/create-contract-history';
import { Response } from 'express';
import * as path from 'path';
import { ContractCode } from '@Constant/contract';
import { StatusContract } from '@Constant/type-employee';
import { endOfDay, getDate, getMonth, getYear, startOfDay } from 'date-fns';
import { UserContract } from '@Constant/user';

@Injectable()
export class ContractHistoryService extends TypeOrmCrudService<ContractHistoryEntity> {
  constructor(
    @InjectRepository(ContractHistoryEntity)
    private repository: Repository<ContractHistoryEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,

  ) {
    super(repository);
  }

  async fetchContractHistoryByUserId(username: string) {
    return await this.repo.find({ where: { username }, relations: ['department','contract'] });
  }

  async create(payload: CreateTypeEmployee): Promise<CreateTypeEmployee> {
    try {
      const now = new Date();
      const { userId, username, contractId, departmentId, status } = payload;
      const user = await this.userRepository.findOne({ id: userId });
      const typeEmployees = await this.repository.find({ username: payload?.username });
      const contract = await this.contractRepository.findOne({ where: { id: contractId } });
      let inDayOfTypeOnDatabase = false;
      let startAt = startOfDay(new Date(payload?.startAt));
      let endAt = endOfDay(new Date(payload?.endAt));

      typeEmployees.forEach(typeEmployee => {
        const validateStart = startAt?.getTime() >= typeEmployee?.startAt?.getTime() && startAt?.getTime() <= typeEmployee?.endAt?.getTime();
        const validateEnd = endAt?.getTime() >= typeEmployee?.startAt?.getTime() && endAt?.getTime() <= typeEmployee?.endAt?.getTime();
        const validateStartEnd = startAt?.getTime() <= typeEmployee?.startAt?.getTime() && endAt?.getTime() >= typeEmployee?.endAt?.getTime();
        if (validateStart || validateEnd || validateStartEnd) inDayOfTypeOnDatabase = true;
      })

      if (inDayOfTypeOnDatabase) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_TYPE_EMPLOYEE_EXIST);
      }
      if (now.getTime() >= startAt?.getTime() && now.getTime() <= endAt?.getTime() && [UserContract.CTV.toString(), UserContract.HDTV.toString()].includes(contract?.code)) {
        await this.userRepository.save({ ...user, contractId: contractId, entryDate: startAt });
      }
      if (now.getTime() >= startAt?.getTime() && now.getTime() <= startAt?.getTime() && [UserContract.HDCT_1_NAM.toString()].includes(contract?.code)) {
        await this.userRepository.save({ ...user, contractId: contractId, startWorkDay: startAt });
      }
      return this.repo.save({ userId, username, startAt, endAt, status, contractId, departmentId });

    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_CREATE_TYPE_EMPLOYEE);
    }
  }

  async upload(id: string, payload: UpdateTypeEmployee) {

    const typeEmployees = await this.repository.find();
    const result: ContractHistoryEntity[] = []
    let dateNull: Date;
    typeEmployees.forEach(v => {
      const startAtUpdate = startOfDay(new Date(v?.startAt));
      let endAtUpdate = endOfDay(new Date(v?.endAt));

      if (endAtUpdate.getFullYear() === 1970 || !v?.endAt) {
        result.push({ ...v, startAt: startAtUpdate, endAt: null });
      } else {
        result.push({ ...v, startAt: startAtUpdate, endAt: endAtUpdate });
      }
    });
    await this.repo.save(result);

    try {
      const now = new Date();
      const { userId, username, status, contractId, departmentId } = payload;
      const typeEmployees = await this.repository.find({ username: payload.username });
      const user = await this.userRepository.findOne({ id: userId });
      const contract = await this.contractRepository.findOne({ where: { id: contractId } });
      const startAt = startOfDay(new Date(payload?.startAt));
      const endAt = endOfDay(new Date(payload?.endAt));

      let inDayOfTypeOnDatabase = false;
      typeEmployees.forEach(typeEmployee => {
        if (typeEmployee?.id !== id) {
          const validateStart = startAt?.getTime() >= typeEmployee?.startAt?.getTime() && startAt?.getTime() <= typeEmployee?.endAt?.getTime();
          const validateEnd = endAt?.getTime() >= typeEmployee?.startAt?.getTime() && endAt?.getTime() <= typeEmployee?.endAt?.getTime();
          const validateStartEnd = startAt?.getTime() <= typeEmployee?.startAt?.getTime() && endAt?.getTime() >= typeEmployee?.endAt?.getTime();
          if (validateStart || validateEnd || validateStartEnd) inDayOfTypeOnDatabase = true;
        }
      })

      if (inDayOfTypeOnDatabase) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_TYPE_EMPLOYEE_EXIST);
      }
      if (now.getTime() >= startAt?.getTime() && now.getTime() <= endAt?.getTime() && [UserContract.CTV.toString(), UserContract.HDTV.toString()].includes(contract?.code)) {
        await this.userRepository.save({ ...user, contractId: contractId, entryDate: startAt });
      }
      if (now.getTime() >= startAt?.getTime() && now.getTime() <= startAt?.getTime() && [UserContract.HDCT_1_NAM.toString()].includes(contract?.code)) {
        await this.userRepository.save({ ...user, contractId: contractId, startWorkDay: startAt });
      }
      return this.repo.save({ id, userId, username, startAt, endAt, status, contractId, departmentId });
    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_CREATE_TYPE_EMPLOYEE);
    }
  }

  async ContractHistory(sheet: Worksheet, type: string) {
    const contractHistoryCON = await this.contractRepository.findOne({ code: 'CTV' });
    const contractHistoryInDatabase = await this.repo.find();
    const contractInDate = await this.contractRepository.find();
    const result = [];
    const users = await this.userRepository.find({ isActive: true });

    sheet.columns = [
      { header: 'Full Name', key: 'fullname' },
      { header: 'Account', key: 'username' },
      { header: 'Type', key: 'status' },
      { header: 'Contract', key: 'contract' },
      { header: 'StartAt', key: 'startAt' },
      { header: 'EndAt', key: 'endAt' },
    ]

    let dataContractHistory: ContractHistoryEntity[];

    if (type === "EMP") {
      dataContractHistory = contractHistoryInDatabase.filter(v => v?.contractId !== contractHistoryCON?.id);
    } else if (type === "CON") {
      dataContractHistory = contractHistoryInDatabase.filter(v => v?.contractId === contractHistoryCON?.id);
    }

    const _newRow = (fullname: string, username: string, status: string, contract: string, startAt: Date, endAt: Date) => ({ fullname, username, status, contract, startAt, endAt });
    dataContractHistory.forEach(v => {
      let contractName = '';
      const startAt = new Date(v?.startAt?.getTime() + 7 * 60 * 60 * 1000);
      const endAt = new Date(v?.endAt?.getTime() + 7 * 60 * 60 * 1000);
      for (let contract of contractInDate) {
        if (v?.contractId === contract?.id) {
          contractName = contract?.name;
          break;
        };
      };

      let fullname = '';
      for (const user of users) {
        if (user?.username === v?.username) {
          fullname = user?.fullname;
          break;
        }
      }
      if (v?.endAt && fullname) {
        result.push(_newRow(fullname, v?.username, v?.status, contractName, startAt, endAt));
      } else if (!v?.endAt && fullname) {
        result.push(_newRow(fullname, v?.username, v?.status, contractName, startAt, null));
      }
    });

    result.sort((a, b) => (a?.username >= b?.username ? 1 : -1));
    return sheet.addRows(result);
  }

  async download(res: Response) {
    const book = new Workbook();
    const sheetOffcial_Staff = book.addWorksheet('Official_Staff');
    await this.ContractHistory(sheetOffcial_Staff, 'EMP');
    const sheetCollaborators = book.addWorksheet('Collaborators');
    await this.ContractHistory(sheetCollaborators, 'CON');
    const filename = `LTS Contract History`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  __isSameDay(dateLeft: Date, dateRight: Date) {
    return (getYear(dateLeft) === getYear(dateRight)
      && getMonth(dateLeft) === getMonth(dateRight)
      && getDate(dateLeft) === getDate(dateRight))
  }

  async importContractHistory(file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) return false;
    if (fileExt !== '.xlsx') return false;

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      raw: false,
    });
    const contractHistories: ImportTypeEmployee[] = [];
    const users = await this.userRepository.find();
    const contract = await this.contractRepository.find();
    const contractHistory = await this.repo.find();
    const listUserUpdateContractId = [];

    for (const item of data) {
      const contractHistoryItem = new ImportTypeEmployee();
      const account = item['Account']?.trim()?.toLocaleLowerCase();
      const contractType = item['Contract Type']?.trim();
      const startDate = item['Start date']?.trim();
      const endDate = item['End-date']?.trim();
      const userId = users.find(v => v?.username?.trim()?.toLocaleLowerCase() === account)?.id;

      if (account && userId) {
        contractHistoryItem.username = account;
        contractHistoryItem.userId = userId;

        switch (contractType) {
          case 'Hợp đồng thử việc':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDTV)?.id;
            contractHistoryItem.status = StatusContract.PROBATIONARY_STAFF;
            break;
          case 'Hợp đồng thử việc 02':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDTV)?.id;
            contractHistoryItem.status = StatusContract.PROBATIONARY_STAFF;
            break;
          case 'Hợp đồng thời hạn 6 tháng':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDCT_6_THANG)?.id;
            contractHistoryItem.status = StatusContract.OFFICIAL_STAFF;
            break;
          case 'Hợp đồng chính thức 1 năm':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDCT_1_NAM)?.id;
            contractHistoryItem.status = StatusContract.OFFICIAL_STAFF;
            break;
          case 'Hợp đồng chính thức 2 năm':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDCT_2_NAM)?.id;
            contractHistoryItem.status = StatusContract.OFFICIAL_STAFF;
            break;
          case 'Hợp đồng không xác định thời hạn':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDKXDTH)?.id;
            contractHistoryItem.status = StatusContract.OFFICIAL_STAFF;
            break;
          case 'Đăng kí kinh doanh':
            contractHistoryItem.contractId = contract.find(v => v?.code === ContractCode.HDKXDTH)?.id;
            contractHistoryItem.status = StatusContract.OFFICIAL_STAFF;
            break;
          default:
            break;
        }

        if (![undefined, null, '~'].includes(startDate)) {
          const monthStart = parseInt(startDate.split('/')[0]) - 1;
          const dayStart = startDate.split('/')[1];
          const yearStart = startDate.split('/')[2];
          const startAt = new Date(yearStart, monthStart, dayStart);
          contractHistoryItem.startAt = startAt;
        } else {
          contractHistoryItem.startAt = null;
        }

        if (![undefined, null, '~'].includes(endDate)) {
          const monthEnd = parseInt(endDate.split('/')[0]) - 1;
          const dayEnd = endDate.split('/')[1];
          const yearEnd = endDate.split('/')[2];
          const endAt = new Date(yearEnd, monthEnd, dayEnd);
          contractHistoryItem.endAt = endAt;
        } else {
          contractHistoryItem.endAt = null;
        }

        contractHistoryItem.isPlusOffDay = false;
        const isExitContractHistory = contractHistory.find(v =>
          v?.userId === userId
          && (this.__isSameDay(new Date(v?.startAt), new Date(contractHistoryItem.startAt))
            || this.__isSameDay(new Date(v?.endAt), new Date(contractHistoryItem.endAt)))
          && (v?.status === contractHistoryItem?.status || v?.status === null)
          && (v?.contractId === contractHistoryItem?.contractId || v?.contractId === null)
        );
        // if not exist contract history then push in arr
        if (!isExitContractHistory) contractHistories.push(contractHistoryItem);
      }
    }

    if (contractHistories && contractHistories.length > 0) {
      for (const user of users) {
        const listContractOfUser = contractHistories.filter(v => v?.userId === user?.id);
        if (listContractOfUser && listContractOfUser.length > 0) {
          const userContractStart = listContractOfUser.map(v => new Date(v?.startAt).getTime());
          const maxStart = Math.max(...userContractStart);
          const contractId = listContractOfUser.find(v => new Date(v?.startAt).getTime() === maxStart)?.contractId;
          listUserUpdateContractId.push({ id: user?.id, contractId });
        }
      }
    }

    const totalBatch = Math.ceil(contractHistories.length / 100);
    for (let i = 0; i < totalBatch; i++) {
      const batch = contractHistories.splice(0, 100)
      await this.repo.save(batch);
    }

    const totalBatchUser = Math.ceil(listUserUpdateContractId.length / 100);
    for (let i = 0; i < totalBatchUser; i++) {
      const batch = listUserUpdateContractId.splice(0, 100)
      await this.userRepository.save(batch);
    }
  }

  async activeContract(id: string, payload: UpdateActiveContract) {
    const contractHistory = await this.repo.findOne(id);
    const user = await this.userRepository.findOne({ where: { id: payload?.userId } });
    const contracts = await this.contractRepository.find();
    const userContracts = await this.repository.find({ where: { userId: user?.id } });
    const currentContract = userContracts ? this._getCurrentContract(userContracts) : '';

    if (!user) throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_USER);
    if (!contractHistory) throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_CONTRACT_HISTORY);
    if (payload?.isActive) {
      await this.userRepository.save({ id: user?.id, username: user?.username, contractId: contracts.find(v => v?.id === contractHistory?.contractId)?.id });
    } else {
      await this.userRepository.save({ id: user?.id, username: user?.username, contractId: null });
    }
    return await this.repo.save({ id: contractHistory?.id, isActive: payload?.isActive })
  }

  _getCurrentContract(listContract: ContractHistoryEntity[]) {
    const currentDate = new Date();
    currentDate.setHours(12);
    let currentContract = '';
    for (const contract of listContract) {
      const isAfterStartAt = contract?.startAt && contract?.startAt.getTime() < currentDate?.getTime();
      const isBeforeEndAt = contract?.endAt && contract?.endAt.getTime() > currentDate?.getTime();
      if ((isAfterStartAt && isBeforeEndAt) || (isAfterStartAt && !contract?.endAt)) currentContract = contract?.contractId;
    }
    return currentContract;
  }

  async asyncDepartmentWithContract() {
    try {
      const users = await this.userRepository.find({ relations: ['contractHistory'] });
      const contractHistoriesUpdate: ContractHistoryEntity[] = [];
      for (const user of users) {
        const contractHistoriesUpdateOfUser = user.contractHistory?.map(contractHistory => ({ ...contractHistory, departmentId: user.departmentId }))
        contractHistoriesUpdate.push(...contractHistoriesUpdateOfUser)
      }
      this.repo.save(contractHistoriesUpdate);
    }
    catch (error) {
      throw new CBadRequestException(error.msg)
    }
  }
}