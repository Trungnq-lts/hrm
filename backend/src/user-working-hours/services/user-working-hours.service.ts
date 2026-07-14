import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { UserEntity } from '@/entities/user.entity';
import { CreateUserWorkingHourDto, UpdateUserWorkingHourDto } from '../dto';
import { endOfDay, startOfDay } from 'date-fns';
import { CBadRequestException } from '@/common/exception';
import { ErrorMessages } from '@/common/constant/error';

@Injectable()
export class UserWorkingHourService extends TypeOrmCrudService<UserWorkingHourEntity> {
  constructor(
    @InjectRepository(UserWorkingHourEntity)
    private repository: Repository<UserWorkingHourEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) {
    super(repository);
  }

  async create(payload: CreateUserWorkingHourDto) {
    const { userId, startAt, endAt, startWorkingHour, endWorkingHour } = payload;
    const userWorkingHours = await this.repository.find({ where: { userId } });
    let startDate = startOfDay(new Date(startAt));
    let endDate = endOfDay(new Date(endAt));
    let checkDuplicate = false;
    userWorkingHours.forEach(v => {
      const validateStart = startDate.getTime() >= startOfDay(v?.startAt).getTime() && startDate.getTime() <= endOfDay(v?.endAt).getTime();
      const validateEnd = endDate.getTime() >= startOfDay(v?.startAt).getTime() && startDate.getTime() <= endOfDay(v?.endAt).getTime();
      const validateStartEnd = startDate.getTime() <= startOfDay(v?.startAt).getTime() && endDate.getTime() >= endOfDay(v?.endAt).getTime();
      if (validateStart || validateEnd || validateStartEnd) checkDuplicate = true;
    })

    if (checkDuplicate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_DUPLICATE_USER_WORKING_HOUR);
    }
    return await this.repository.save({ userId, startAt, endAt, startWorkingHour, endWorkingHour });
  }

  async update(id: string, payload: UpdateUserWorkingHourDto) {
    const { userId, startAt, endAt, startWorkingHour, endWorkingHour } = payload;
    const userWorkingHours = await this.repository.find({ where: { userId } });
    let startDate = startOfDay(new Date(startAt));
    let endDate = endOfDay(new Date(endAt));
    let checkDuplicate = false;
    userWorkingHours.forEach(userWorkingHour => {
      if (userWorkingHour?.id !== id) {
        const validateStart = startDate.getTime() >= startOfDay(userWorkingHour?.startAt).getTime() && startDate.getTime() <= endOfDay(userWorkingHour?.endAt).getTime();
        const validateEnd = endDate.getTime() >= startOfDay(userWorkingHour?.startAt).getTime() && startDate.getTime() <= endOfDay(userWorkingHour?.endAt).getTime();
        const validateStartEnd = startDate.getTime() <= startOfDay(userWorkingHour?.startAt).getTime() && endDate.getTime() >= endOfDay(userWorkingHour?.endAt).getTime();
        if (validateStart || validateEnd || validateStartEnd) checkDuplicate = true;
      }
    })

    if (checkDuplicate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_DUPLICATE_USER_WORKING_HOUR);
    }
    return await this.repository.update(id,{ userId, startAt, endAt, startWorkingHour, endWorkingHour });
  }

  async deleteUserWorkingHour(id: string) {
    const userWorkingHour = await this.repository.findOne({ where: { id } });
    if (!userWorkingHour) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER_WORKING_HOUR);
    }
    await this.repository.softDelete(userWorkingHour?.id);
  }

}







