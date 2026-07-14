import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import * as path from 'path';
import * as fs from 'fs';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CBadRequestException } from '@Exception/index';
import { ErrorMessages } from '@Constant/error';
import { FileEntity } from '@/entities/file.entity';
import { UserEntity } from '@/entities/user.entity';

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(FileEntity)
    private fileRepo: Repository<FileEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private configService: ConfigService,
  ) {
  }

  async create(files: Express.Multer.File, user: UserIdentity, folderName: string) {
    if (!files) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPLOAD)
    if (!user) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);

    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    const mimeTypes = files?.mimetype;
    const validMineTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];

    if (!validMineTypes.includes(String(mimeTypes))) throw new CBadRequestException(ErrorMessages.INVALID_FILE);

    const dir = this.configService.get('app.uploadDir');
    const url = this.configService.get('app.urlImg');
    const fileOrgName = files?.originalname;
    const fileExt = path.extname(fileOrgName);
    const time = (new Date()).getTime();
    const fileName = `${randomUUID()}-${time}-${randomUUID()}${fileExt}`;
    const type = mimeTypes.split('/').pop();

    if (!fs.existsSync(`${dir}/${auth?.username}/${folderName}`)) {
      fs.mkdirSync(`${dir}/${auth?.username || 'member'}/${folderName}`, { recursive: true });
    }

    const dirFile = `${dir}/${auth?.username || 'member'}/${folderName}/${fileName}`;
    fs.writeFileSync(dirFile, files?.buffer);
    const file = new FileEntity();
    file.url = `${url}/${auth?.username || 'member'}/${folderName}/${fileName}`;
    file.orgName = fileOrgName;
    file.ext = fileExt;
    file.type = type;
    file.mime = String(mimeTypes);
    file.name = fileOrgName;
    if (user) {
      file.userId = user?.sub;
    }
    return await this.fileRepo.save(file);
  }

  async createFilePDF(files: Express.Multer.File, name: string, user: UserIdentity, folderName: string) {
    if (!files) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPLOAD)
    if (!user) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);

    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    const mimeTypes = files?.mimetype;
    const validMineTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    if (!validMineTypes.includes(String(mimeTypes))) throw new CBadRequestException(ErrorMessages.INVALID_FILE);

    const dir = this.configService.get('app.uploadDir');
    const url = this.configService.get('app.urlImg');
    const fileOrgName = files?.originalname;
    const fileExt = path.extname(fileOrgName);
    const time = (new Date()).getTime();
    const fileName = `${name}-${time}${fileExt}`;
    const type = mimeTypes.split('/').pop();

    if (!fs.existsSync(`${dir}/cvs/${folderName}`)) {
      fs.mkdirSync(`${dir}/cvs/${folderName}`, { recursive: true });
    }

    const dirFile = `${dir}/cvs/${folderName}/${fileName}`;
    fs.writeFileSync(dirFile, files?.buffer);
    const file = new FileEntity();
    file.url = `${url}/cvs/${folderName}/${fileName}`;
    file.orgName = fileOrgName;
    file.ext = fileExt;
    file.type = type;
    file.mime = String(mimeTypes);
    file.name = fileOrgName;
    if (user) {
      file.userId = user?.sub;
    }
    return await this.fileRepo.save(file);
  }

  async createFileCertificatePDF(files: Express.Multer.File, name: string, user: UserIdentity, folderName: string) {
    if (!files) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPLOAD)
    if (!user) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);

    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    const mimeTypes = files?.mimetype;
    const validMineTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];

    if (!validMineTypes.includes(String(mimeTypes))) throw new CBadRequestException(ErrorMessages.INVALID_FILE);

    const dir = this.configService.get('app.uploadDir');
    const url = this.configService.get('app.urlImg');
    const fileOrgName = files?.originalname;
    const fileExt = path.extname(fileOrgName);
    const time = (new Date()).getTime();
    const fileName = `${name}-${time}${fileExt}`;
    const type = mimeTypes.split('/').pop();

    if (!fs.existsSync(`${dir}/cvs/${folderName}`)) {
      fs.mkdirSync(`${dir}/cvs/${folderName}`, { recursive: true });
    }

    const dirFile = `${dir}/cvs/${folderName}/${fileName}`;
    fs.writeFileSync(dirFile, files?.buffer);
    const file = new FileEntity();
    file.url = `${url}/cvs/${folderName}/${fileName}`;
    file.orgName = fileOrgName;
    file.ext = fileExt;
    file.type = type;
    file.mime = String(mimeTypes);
    file.name = fileOrgName;
    if (user) {
      file.userId = user?.sub;
    }
    return await this.fileRepo.save(file);
  }

  async updateUsed(url: string[], used: boolean) {
    const listFiles = await this.fileRepo.find({ where: { url: In(url) } });
    const filesUpdateUsed = listFiles.map(v => ({ ...v, used }));
    return await this.fileRepo.save(filesUpdateUsed);
  }

  async createAvatar(files: Express.Multer.File, user: UserIdentity) {
    if (!files) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPLOAD)
    if (!user) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);

    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    const mimeTypes = files?.mimetype;
    const validMineTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];

    if (!validMineTypes.includes(String(mimeTypes))) throw new CBadRequestException(ErrorMessages.INVALID_FILE);

    const dir = this.configService.get('app.uploadDir');
    const url = this.configService.get('app.urlImg');
    const fileOrgName = files?.originalname;
    const fileExt = path.extname(fileOrgName);
    const fileName = `${auth?.username}.png`;
    const type = mimeTypes.split('/').pop();

    if (!fs.existsSync(`${dir}/${auth?.username}/avatar`)) {
      fs.mkdirSync(`${dir}/${auth?.username || 'member'}/avatar`, { recursive: true });
    }

    const dirFile = `${dir}/${auth?.username || 'member'}/avatar/${fileName}`;
    fs.writeFileSync(dirFile, files?.buffer);
    const file = new FileEntity();
    file.url = `${url}/${auth?.username || 'member'}/avatar/${fileName}`;
    file.orgName = fileOrgName;
    file.ext = fileExt;
    file.type = type;
    file.mime = String(mimeTypes);
    file.name = fileOrgName;
    if (user) {
      file.userId = user?.sub;
    }
    return await this.fileRepo.save(file);
  }
}
