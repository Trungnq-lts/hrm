import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { holiday } from '../data/config-holiday';
import { CreateConfigHolidayDto } from '../dto/create-config-holiday.dto';
import { UserIdentity } from '@Decorator/auth.decorator';
import { checkRole } from '@/roles/services/check-role.service';
import { RolePerms } from '@Constant/role';
import { CBadRequestException } from '@Common/exception';
import { ErrorMessages } from '@Constant/error';
import { isBefore, isEqual } from 'date-fns';

@Injectable()
export class ConfigHolidayService extends TypeOrmCrudService<ConfigHolidayEntity> {
  constructor(
    @InjectRepository(ConfigHolidayEntity)
    private repository: Repository<ConfigHolidayEntity>,
  ) {
    super(repository);
    this.dumpHoliday();
  }

  async dumpHoliday() {
    const count = await this.repo.count();
    if (count === 0) {
      await this.repo.insert(holiday);
    }
  }

  async create(user?: UserIdentity, payload?: CreateConfigHolidayDto): Promise<ConfigHolidayEntity> {
    const isPermission = checkRole([RolePerms.HOLIDAY_SETTING], user?.pers);
    const holiday = await this.repo.find();
    const payloadStartAt = new Date(payload?.startAt);
    const payloadEndAt = new Date(payload?.endAt);

    if (!isPermission) throw new CBadRequestException(ErrorMessages.INVALID_PERMISSION);

    const hasRequestDuplicateTime = holiday.some(r => {
      const startAt = new Date(r?.startAt);
      const endAt = new Date(r?.endAt);
      return (
        (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt))
        || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt))
        || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt))
        || (isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt))
        || (isEqual(payloadStartAt, endAt) || isEqual(payloadEndAt, startAt))
      );
    });
    if (hasRequestDuplicateTime) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_HOLIDAY_DUPLICATE_TIME);
    const startAt = new Date(`${payload?.startAt} 00:00:00`);
    const endAt = new Date(`${payload?.endAt} 23:59:59`);
    return await this.repo.save({ ...payload, startAt, endAt });
  }

  async update(id?: string, user?: UserIdentity, payload?: CreateConfigHolidayDto): Promise<ConfigHolidayEntity> {
    const isPermission = checkRole([RolePerms.HOLIDAY_SETTING], user?.pers);
    const holiday = await this.repo.find();
    const payloadStartAt = new Date(payload?.startAt);
    const payloadEndAt = new Date(payload?.endAt);

    if (!isPermission) throw new CBadRequestException(ErrorMessages.INVALID_PERMISSION);

    const hasRequestDuplicateTime = holiday.some(r => {
      const startAt = new Date(r?.startAt);
      const endAt = new Date(r?.endAt);
      return (
        (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt) && r?.id !== id)
        || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt) && r?.id !== id)
        || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt) && r?.id !== id)
        || ((isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt)) && r?.id !== id)
        || ((isEqual(payloadStartAt, endAt) || isEqual(payloadEndAt, startAt)) && r?.id !== id)
      );
    });
    if (hasRequestDuplicateTime) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_HOLIDAY_DUPLICATE_TIME);
    const startAt = new Date(`${payload?.startAt} 00:00:00`);
    const endAt = new Date(`${payload?.endAt} 23:59:59`);
    return await this.repo.save({ id, ...payload, startAt, endAt });
  }

}
