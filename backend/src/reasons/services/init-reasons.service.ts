import { OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { reasonTypes } from '../data/reason-types';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { ReasonConfigs } from '../data/reason';

export class InitReasonService implements OnModuleInit {
  constructor(
    @InjectRepository(ReasonEntity)
    private repository: Repository<ReasonEntity>,
    @InjectRepository(ReasonTypeEntity)
    private reasonTypeRepository: Repository<ReasonTypeEntity>,
  ) { }

  async onModuleInit() {
    let mapReasonType = new Map();
    if ((await this.reasonTypeRepository.count()) === 0) {
      await this.reasonTypeRepository.insert(reasonTypes);
    }
    const rts = await this.reasonTypeRepository.find();
    const reasons = await this.repository.find();
    if (rts.length > 0) {
      let promises = [];
      const CCU = 10;
      for (const rt of rts) {
        mapReasonType.set(`${rt.code}`, rt);
      }
      for (const reasonType of reasonTypes) {
        if (!mapReasonType.get(reasonType.code)) {
          const rs = await this.reasonTypeRepository.save(reasonType);
          const reason = ReasonConfigs.find(v => v?.rootCode === rs?.code);
          const { title, content, customCode } = reason;
          promises.push(this.repository.save({ title, content, reasonTypeId: rs?.id, code: customCode }));
        }
      }
      const round = Math.ceil(promises.length / CCU);
      for (let i = 0; i < round; i++) {
        await Promise.all(promises.splice(0, CCU))
      }
    }
    if (reasons.length === 0) {
      const raws = ReasonConfigs.map((v) => {
        const { title, content } = v;
        const reasonType = rts.find((rt) => rt?.code === v?.rootCode);
        return {
          title,
          content,
          reasonTypeId: reasonType?.id,
          code: v?.customCode,
        };
      });
      await this.repository.insert(raws);
    }
  }
}
