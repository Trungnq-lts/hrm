import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { rooms } from '../data/room';
import { RoomEntity } from '@/entities/room.entity';

@Injectable()
export class RoomService extends TypeOrmCrudService<RoomEntity> {
  constructor(
    @InjectRepository(RoomEntity)
    private repository: Repository<RoomEntity>,
  ) {
    super(repository);
    this.dumpRooms();
  }

  async dumpRooms() {
    const count = await this.repository.count();
    if (count == 0) {
      await this.repository.insert(rooms);
    }
  }

  async delete(id: string) {
    await this.repo.softDelete({ });
  }
}
