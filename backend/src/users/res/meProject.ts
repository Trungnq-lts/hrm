import { ProjectEntity } from '@/entities/project.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { ApiProperty } from '@nestjs/swagger';

export class meProjects {
  @ApiProperty({ isArray: true, type: ProjectEntity })
  data?: UserProjectEntity[];

  @ApiProperty()
  total: number;
}
