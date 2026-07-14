import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CNotFoundRequestException } from '@Common/exception';
import { contracts } from '../data/contracts';
import { ContractEntity } from '@/entities/contract.entity';
import { UserEntity } from '@/entities/user.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ContractCode } from '@Constant/contract';
import { addMonths, addYears } from 'date-fns';
import { StatusContract } from '@Constant/type-employee';

@Injectable()
export class ContractService extends TypeOrmCrudService<ContractEntity> {
  constructor(
    @InjectRepository(ContractEntity)
    private repository: Repository<ContractEntity>,
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,
  ) {
    super(repository);
    this.dumpContract();
  }

  async dumpContract() {
    const count = await this.repo.count();
    if (count === 0) {
      await this.repo.insert(contracts);
    }
  }

  async delete(id: string) {
    const contract = await this.userRepo.findOne({ where: { contractId: id } });
    if (contract) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_DELETE_CONTRACT);
    }

    await this.repo.softDelete({
      id: In([id]),
    });
  }

  // check not exits HD code
  __existsHDCode(userContracts, contractCode) {
    const except = Object.values(ContractCode).filter(v => v && v !== contractCode)
    let flag = true
    for (let i = 0; i < userContracts.length; i++) {
      if (except.includes(userContracts[i].code)) {
        flag = false;
        break;
      }
    }
    return flag;
  }

  // check if have CTV and have not contractHDTV,contractHDCT_1_NAM,contractHDCT_2_NAM,contractHDKXDTH
  async __addHDTV(userContracts, contractHistories, id, user, contracts) {
    const status = StatusContract.PROBATIONARY_STAFF;
    const endOfContract = contractHistories.find(v => v?.contractId === userContracts.find(v => v?.code === ContractCode.CTV)?.id)?.endAt;
    const __tempEndOfContract = endOfContract;
    let startOfNewContract;
    if (!__tempEndOfContract) startOfNewContract = new Date();
    startOfNewContract = new Date(__tempEndOfContract).setDate(new Date(__tempEndOfContract).getDate() + 1);
    const __tempStartOfNewContract = startOfNewContract;
    const endOfNewContract = addMonths(new Date(__tempStartOfNewContract), 2);
    const contractId = contracts.find(v => v?.code === ContractCode.HDTV)?.id;
    const newContract = {
      userId: id,
      username: user?.username,
      status,
      startAt: new Date(startOfNewContract),
      endAt: endOfNewContract,
      contractId
    };
    await this.contractHistoryRepository.save(newContract);
    await this.userRepo.save({ id, contractId, entryDate: new Date(startOfNewContract) });
  }

  async __addHDCT1N(userContracts, contractHistories, id, user, contracts) {
    const status = StatusContract.OFFICIAL_STAFF;
    let endOfContract;
    if (userContracts.map(v => v && v?.code).includes(ContractCode.HDTV)) {
      endOfContract = contractHistories.find(v => v?.contractId === userContracts.find(v => v?.code === ContractCode.HDTV)?.id)?.endAt;
    } else {
      endOfContract = contractHistories.find(v => v?.contractId === userContracts.find(v => v?.code === ContractCode.CTV)?.id)?.endAt;
    }
    const __tempEndOfContract = endOfContract;
    let startOfNewContract;
    if (!__tempEndOfContract) startOfNewContract = new Date();
    startOfNewContract = new Date(__tempEndOfContract).setDate(new Date(__tempEndOfContract).getDate() + 1);
    const __tempStartOfNewContract = startOfNewContract;
    const endOfNewContract = addYears(new Date(__tempStartOfNewContract), 1);
    const contractId = contracts.find(v => v?.code === ContractCode.HDCT_1_NAM)?.id
    const newContract = {
      userId: id,
      username: user?.username,
      status,
      startAt: new Date(startOfNewContract),
      endAt: endOfNewContract,
      contractId
    };
    await this.contractHistoryRepository.save(newContract);
    await this.userRepo.save({ id, contractId, startWorkDay: new Date(startOfNewContract) });
  }

  async __addHDCT2N(userContracts, contractHistories, id, user, contracts) {
    const status = StatusContract.OFFICIAL_STAFF;
    const endOfContract = contractHistories.find(v => v?.contractId === userContracts.find(v => v?.code === ContractCode.HDCT_1_NAM)?.id)?.endAt;
    const __tempEndOfContract = endOfContract;
    let startOfNewContract;
    if (!__tempEndOfContract) startOfNewContract = new Date();
    startOfNewContract = new Date(__tempEndOfContract).setDate(new Date(__tempEndOfContract).getDate() + 1);
    const __tempStartOfNewContract = startOfNewContract;
    const endOfNewContract = addYears(new Date(__tempStartOfNewContract), 2);
    const contractId = contracts.find(v => v?.code === ContractCode.HDCT_2_NAM)?.id;
    const newContract = {
      userId: id,
      username: user?.username,
      status,
      startAt: new Date(startOfNewContract),
      endAt: endOfNewContract,
      contractId
    };
    await this.contractHistoryRepository.save(newContract);
    await this.userRepo.save({ id, contractId });
  }

  async __addHDKXDTH(userContracts, contractHistories, id, user, contracts) {
    const status = StatusContract.OFFICIAL_STAFF;
    const endOfContract = contractHistories.find(v => v?.contractId === userContracts.find(v => v?.code === ContractCode.HDCT_2_NAM)?.id)?.endAt;
    const __tempEndOfContract = endOfContract;
    let startOfNewContract;
    if (!__tempEndOfContract) startOfNewContract = new Date();
    startOfNewContract = new Date(__tempEndOfContract).setDate(new Date(__tempEndOfContract).getDate() + 1);
    const contractId = contracts.find(v => v?.code === ContractCode.HDKXDTH)?.id;
    const newContract = {
      userId: id,
      username: user?.username,
      status,
      startAt: new Date(startOfNewContract),
      endAt: null,
      contractId
    };
    await this.contractHistoryRepository.save(newContract);
    await this.userRepo.save({ id, contractId });
  }

  async changeContract(id?: string, type?: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    const contractHistories = await this.contractHistoryRepository.find({ where: { userId: id } });
    const contracts = await this.repo.find();
    const contractByUser: ContractEntity[] = [];

    if (!user) throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);

    if (contractHistories && contractHistories.length > 0) {
      for (const item of contractHistories) {
        if (item?.contractId) contractByUser.push(contracts.find(v => v?.id === item?.contractId));
      }
    }
    const userContracts = contractByUser.map(v => ({ id: v?.id, code: v?.code }));
    // add HDCT_1_NAM
    if (
      (userContracts.map(v => v && v?.code).includes(ContractCode.HDTV)
        && !this.__existsHDCode(userContracts, ContractCode.HDCT_1_NAM)
        && type === ContractCode.HDCT_1_NAM)
      || (userContracts.map(v => v
        && v?.code).includes(ContractCode.CTV)
        && !this.__existsHDCode(userContracts, ContractCode.HDCT_1_NAM)
        && type === ContractCode.HDCT_1_NAM)
    ) {
      await this.__addHDCT1N(userContracts, contractHistories, id, user, contracts);
    }
    // add HDTV
    if (userContracts.map(v => v && v?.code).includes(ContractCode.CTV) && !this.__existsHDCode(userContracts, ContractCode.HDTV)
      && type === ContractCode.HDTV
      && !userContracts.map(v => v && v?.code).includes(ContractCode.HDCT_1_NAM)
      && !userContracts.map(v => v && v?.code).includes(ContractCode.HDCT_2_NAM)
      && !userContracts.map(v => v && v?.code).includes(ContractCode.HDKXDTH)
    ) {
      await this.__addHDTV(userContracts, contractHistories, id, user, contracts);
    }
    // add HDCT_2_NAM
    if (userContracts.map(v => v && v?.code).includes(ContractCode.HDCT_1_NAM) && !this.__existsHDCode(userContracts, ContractCode.HDCT_2_NAM)
      && type === ContractCode.HDCT_2_NAM
      && !userContracts.map(v => v && v?.code).includes(ContractCode.HDKXDTH)
    ) {
      await this.__addHDCT2N(userContracts, contractHistories, id, user, contracts);
    }
    // add HDKXDTH
    if (userContracts.map(v => v && v?.code).includes(ContractCode.HDCT_2_NAM) && !this.__existsHDCode(userContracts, ContractCode.HDKXDTH)
      && type === ContractCode.HDKXDTH
    ) {
      await this.__addHDKXDTH(userContracts, contractHistories, id, user, contracts);
    }
  }
}
