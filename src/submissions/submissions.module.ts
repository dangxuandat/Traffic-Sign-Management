import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';
import { AiDetectionService } from './services/ai-detection.service';
import { Submission } from '../entities/submission.entity';
import { User } from '../entities/user.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';

/**
 * Submissions module
 * Handles traffic sign submission, AI detection, and coin management
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Submission, User, CoinTransaction]),
    HttpModule,
  ],
  controllers: [SubmissionsController],
  providers: [SubmissionsService, AiDetectionService],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}

