import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CalendarEntity } from '@/entities/calendar.entity';
import { CreateCalendarDto } from '../dto';
import { UserEntity } from '@/entities/user.entity';
import { RoomEntity } from '@/entities/room.entity';
import { DepartmentEntity } from '@/entities/department.entity';

@Injectable()
export class CalendarService extends TypeOrmCrudService<CalendarEntity> {
  constructor(
    @InjectRepository(CalendarEntity)
    private repository: Repository<CalendarEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(RoomEntity)
    private roomRepository: Repository<RoomEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
  ) {
    super(repository);
  }

  async create(payload: CreateCalendarDto) {
    const joiner = JSON.stringify(payload?.joiner);
    await this.repository.save({ ...payload, joiner });
  }

  async calendars() {
    const users = await this.userRepository.find({ select: ['id', 'username'] });
    const rooms = await this.roomRepository.find({ select: ['id', 'code'] });
    const departments = await this.departmentRepository.find({ select: ['id', 'code'] });
    const calendars = await this.repository.find();
    const data = [];
    for (const calendar of calendars) {
      const user = users?.find(v => v?.id === calendar?.userId);
      const room = rooms?.find(v => v?.id === calendar?.roomId);
      const department = departments?.find(v => v?.id === calendar?.departmentId);
      const joiners = JSON.parse(calendar?.joiner)
      const dataCalendar = [];
      dataCalendar.push(calendar?.title, calendar?.startAt, calendar?.endAt, calendar?.type, calendar?.priority)
      // joiner
      const dataJoiner = [];
      for (const joiner of joiners) {
        const nameJoiner = users?.find(v => v?.id === joiner)
        if (nameJoiner) {
          dataJoiner.push(nameJoiner);
        }
      }
      data.push({ dataJoiner, user, room, department, dataCalendar })
    }
    return data;
  }

  async update(id:string, payload:CreateCalendarDto){
    const joiner = JSON.stringify(payload?.joiner);
    await this.repository.save({...payload, joiner,id });
  }
}