import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OfferEntity } from '@/entities/offer.entity';
import { OfferController } from './offers.controller';
import { OfferService } from './services/offers.service';
import { CvEntity } from '@/entities/cv.entity';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { UserEntity } from '@/entities/user.entity';
import { EmailModule } from '@/email/email.module';
import { RoleEntity } from '@/entities/role.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { OnboardEntity } from '@/entities/onboard.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    OfferEntity,
    CvEntity,
    RoundResultEntity,
    CandidateEntity,
    EvaluateEntity,
    UserEntity,
    RoleEntity,
    ContractEntity,
    ContractHistoryEntity,
    OnboardEntity
  ]),EmailModule],
  controllers: [OfferController],
  providers: [OfferService],
})
export class OfferModule {}
