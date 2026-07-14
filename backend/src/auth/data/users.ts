import * as bcrypt from 'bcrypt';
import { USER_SALT_PASSWORD } from '@Constant/user';
import { UserEntity } from '@/entities/user.entity';
import { UserPosition } from '@Constant/user';

export const users: UserEntity[] = [
  {
    username: 'admin',
    email: 'admin@gmail.com',
    password: bcrypt.hashSync('admin@123', USER_SALT_PASSWORD),
    role: {
      id: 1,
    },
    position: UserPosition.STAFF,
    offDays: 6,
  },
];
