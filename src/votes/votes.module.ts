import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vote } from '../entities/vote.entity';
import { SubmissionsModule } from '../submissions/submissions.module';
import { VotesService } from './votes.service';
import { VotesController } from './votes.controller';
import { VotesWorker } from './votes.worker';

@Module({
  imports: [TypeOrmModule.forFeature([Vote]), SubmissionsModule],
  providers: [VotesService, VotesWorker],
  controllers: [VotesController],
  exports: [VotesService],
})
export class VotesModule {}


