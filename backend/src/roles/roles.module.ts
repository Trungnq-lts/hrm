import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessControlModule, RolesBuilder } from 'nest-access-control';
import { RoleEntity } from '@/entities/role.entity';
import { RoleController } from './roles.controller';
import { CheckRoleService } from './services/check-role.service';
import { InitRoleService } from './services/ini_role.service';
import { RoleService } from './services/roles.service';

const roles: RolesBuilder = new RolesBuilder();

@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity]), AccessControlModule.forRoles(roles)],
  providers: [InitRoleService, RoleService, CheckRoleService],
  controllers: [RoleController],
  exports: [CheckRoleService],
})
export class RoleModule { }
