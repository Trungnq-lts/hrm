import { InjectConnection } from '@nestjs/typeorm';
import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ReasonEntity } from '@/entities/reason.entity';
import { Connection, Repository } from 'typeorm';

@ValidatorConstraint({ async: true })
export class IsNotExitsRoleConstraint implements ValidatorConstraintInterface {
  constructor(@InjectConnection() protected readonly connection: Connection) { }
  validate(role: any, args: ValidationArguments) {
    return this.connection
      .getRepository(ReasonEntity)
      .findOne({
        where: {
          id: role?.id || 0,
        },
      })
      .then((user) => {
        if (user) return true;
        return false;
      });
  }
  defaultMessage(args: ValidationArguments) {
    return `role not exist`;
  }
}

export function IsNotExitsRole(validationOptions?: ValidationOptions) {
  return function(object: Object, propertyName: string) {
    registerDecorator({
      name: 'checkRole',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsNotExitsRoleConstraint,
    });
  };
}
