import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vote } from '../entities/vote.entity';
import { Submission, SubmissionStatus } from '../entities/submission.entity';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class VotesService {
  constructor(
    @InjectRepository(Vote) private readonly votesRepo: Repository<Vote>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  public async castVote(userId: string, submissionId: string, value: number) {
    if (value !== -1 && value !== 1) {
      throw new BadRequestException('Vote value must be -1 or 1');
    }
    const submission = await this.dataSource.getRepository(Submission).findOne({ where: { id: submissionId } });
    if (!submission || submission.status !== SubmissionStatus.PENDING) {
      throw new BadRequestException('Submission is not open for voting');
    }

    // Simplified weights; real impl would read profile/expertise
    const weight = 0.5;

    await this.dataSource.transaction(async (em) => {
      const votesRepo = em.getRepository(Vote);
      const subRepo = em.getRepository(Submission);

      let vote = await votesRepo.findOne({ where: { submission: { id: submissionId } as any, voter: { id: userId } as any } });
      if (!vote) {
        vote = votesRepo.create({ submission: { id: submissionId } as any, voter: { id: userId } as any, value, weight: String(weight) });
      } else {
        vote.value = value;
        vote.weight = String(weight);
      }
      await votesRepo.save(vote);

      const delta = value * weight;
      submission.voteScore = String(Number(submission.voteScore) + delta);
      submission.votesCount = submission.votesCount + 1;
      await subRepo.save(submission);
    });

    return { ok: true };
  }

  public async applyThresholds(): Promise<number> {
    const subRepo = this.dataSource.getRepository(Submission);
    const toClose = await subRepo.find({ where: { status: SubmissionStatus.PENDING } });
    let updated = 0;
    for (const s of toClose) {
      const score = Number(s.voteScore);
      if (s.votesCount >= 5 && score >= 10) {
        s.status = SubmissionStatus.ACCEPTED;
        s.thresholdApplied = 'accept';
        await subRepo.save(s);
        updated++;
      } else if (s.votesCount >= 5 && score <= -10) {
        s.status = SubmissionStatus.REJECTED;
        s.thresholdApplied = 'reject';
        await subRepo.save(s);
        updated++;
      }
    }
    return updated;
  }
}


