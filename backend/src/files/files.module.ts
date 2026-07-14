import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { FilesService } from './services/files.service';
import { FilesController } from './files.controller';
import { FileEntity } from '@/entities/file.entity';
import { UserEntity } from '@/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([FileEntity, UserEntity])
  ],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService],
})
export class FilesModule { }
