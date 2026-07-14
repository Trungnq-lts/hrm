import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { JobImportEntity } from './job-import.entity';
import { SessionEntity } from './session.entity';
import { FileEntity } from './file.entity';
import { RoleEntity } from './role.entity';
import { UserEntity } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, SessionEntity, RoleEntity, JobImportEntity, FileEntity])],
})
export class EModule { }
