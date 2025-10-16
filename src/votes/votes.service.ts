import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vote } from '../entities/vote.entity';
import { Submission } from '../entities/submission.entity';
import { User } from '../entities/user.entity';
import { CastVoteDto } from './dto';

/**
 * Service for managing community voting on submissions
 */
@Injectable()
export class VotesService {
  private readonly logger = new Logger(VotesService.name);

  constructor(
    @InjectRepository(Vote)
    private readonly voteRepository: Repository<Vote>,
    @InjectRepository(Submission)
    private readonly submissionRepository: Repository<Submission>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Get all pending submissions available for voting
   * Excludes submissions created by the requesting user
   */
  async getPendingSubmissions(userId: number): Promise<any[]> {
    const submissions = await this.submissionRepository
      .createQueryBuilder('submission')
      .leftJoinAndSelect('submission.user', 'user')
      .leftJoinAndSelect('submission.votes', 'vote')
      .where('submission.status = :status', { status: 'pending' })
      .andWhere('submission.userId != :userId', { userId })
      .orderBy('submission.createdAt', 'DESC')
      .getMany();

    // Calculate voting statistics for each submission
    return submissions.map((submission) => {
      const totalVotes = submission.votes.length;
      const upvotes = submission.votes.filter((v) => v.voteValue === 1).length;
      const downvotes = submission.votes.filter(
        (v) => v.voteValue === -1,
      ).length;
      const approvalRate =
        totalVotes > 0 ? (upvotes / totalVotes) * 100 : null;

      return {
        submissionId: submission.submissionId,
        signType: submission.signType,
        description: submission.description,
        location: submission.location,
        imageUrl: submission.imageUrl,
        createdAt: submission.createdAt,
        submittedBy: submission.user.username,
        totalVotes,
        upvotes,
        downvotes,
        approvalRate,
      };
    });
  }

  /**
   * Cast a vote on a submission
   * Calculates weight based on user reputation and proximity
   */
  async castVote(
    userId: number,
    castVoteDto: CastVoteDto,
  ): Promise<{ message: string; vote: Vote }> {
    const { submissionId, voteValue } = castVoteDto;

    // Fetch submission with relations
    const submission = await this.submissionRepository.findOne({
      where: { submissionId },
      relations: ['user'],
    });

    if (!submission) {
      throw new NotFoundException(
        `Submission with ID ${submissionId} not found`,
      );
    }

    // Validate submission is pending
    if (submission.status !== 'pending') {
      throw new BadRequestException(
        `Cannot vote on ${submission.status} submission`,
      );
    }

    // Prevent voting on own submission
    if (submission.userId === userId) {
      throw new BadRequestException('Cannot vote on your own submission');
    }

    // Fetch voter's data
    const voter = await this.userRepository.findOne({
      where: { userId },
    });

    if (!voter) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Check if user already voted
    const existingVote = await this.voteRepository.findOne({
      where: { submissionId, userId },
    });

    if (existingVote) {
      throw new BadRequestException(
        'You have already voted on this submission',
      );
    }

    // Calculate vote weight
    const weight = this.calculateVoteWeight(voter, submission);

    // Create and save vote
    const vote = this.voteRepository.create({
      submissionId,
      userId,
      voteValue,
      weight,
    });

    await this.voteRepository.save(vote);

    this.logger.log(
      `User ${userId} cast vote ${voteValue} on submission ${submissionId} with weight ${weight}`,
    );

    // Check if submission should be auto-approved/rejected
    await this.checkSubmissionThreshold(submissionId);

    return {
      message: 'Vote cast successfully',
      vote,
    };
  }

  /**
   * Calculate vote weight based on reputation and proximity
   * Weight formula: 1 + (reputation / 1000) + proximityBonus
   * Max weight: 2.5
   */
  private calculateVoteWeight(voter: User, submission: Submission): number {
    let weight = 1.0;

    // Reputation-based weight (max +0.5)
    const reputationBonus = Math.min(voter.reputation / 1000, 0.5);
    weight += reputationBonus;

    // Expertise-based weight (max +0.3)
    const expertiseBonus = Math.min(voter.expertiseLevel / 100, 0.3);
    weight += expertiseBonus;

    // Proximity bonus would be calculated here if user location is available
    // For now, we skip proximity calculation as user location is not in the schema
    // In a real implementation, you would:
    // 1. Store user's current location or preferred location
    // 2. Calculate distance using PostGIS ST_Distance
    // 3. Add bonus for voters within certain radius (e.g., +0.7 if within 1km)

    // Cap maximum weight at 2.5
    weight = Math.min(weight, 2.5);

    return Math.round(weight * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Check if submission meets approval/rejection threshold
   * Auto-approve if >70% approval with 5+ votes or submission is 7+ days old
   * Auto-reject if <30% approval
   */
  async checkSubmissionThreshold(submissionId: number): Promise<void> {
    const submission = await this.submissionRepository.findOne({
      where: { submissionId },
      relations: ['votes'],
    });

    if (!submission || submission.status !== 'pending') {
      return;
    }

    const votes = submission.votes;
    const totalVotes = votes.length;

    if (totalVotes === 0) {
      return;
    }

    // Calculate weighted approval rate
    const totalWeight = votes.reduce((sum, vote) => sum + vote.weight, 0);
    const upvoteWeight = votes
      .filter((v) => v.voteValue === 1)
      .reduce((sum, vote) => sum + vote.weight, 0);

    const approvalRate = (upvoteWeight / totalWeight) * 100;

    // Check age of submission
    const submissionAge =
      (Date.now() - submission.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const isOldEnough = submissionAge >= 7;

    this.logger.log(
      `Submission ${submissionId}: ${totalVotes} votes, ${approvalRate.toFixed(1)}% approval, ${submissionAge.toFixed(1)} days old`,
    );

    // Auto-approve conditions
    if (approvalRate >= 70 && (totalVotes >= 5 || isOldEnough)) {
      submission.status = 'approved';
      await this.submissionRepository.save(submission);
      this.logger.log(`Submission ${submissionId} auto-approved`);
      return;
    }

    // Auto-reject conditions
    if (approvalRate < 30) {
      submission.status = 'rejected';
      await this.submissionRepository.save(submission);
      this.logger.log(`Submission ${submissionId} auto-rejected`);
      return;
    }
  }

  /**
   * Scheduled job to check all pending submissions for threshold compliance
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async processAllPendingSubmissions(): Promise<void> {
    this.logger.log('Running scheduled threshold check for pending submissions');

    const pendingSubmissions = await this.submissionRepository.find({
      where: { status: 'pending' },
      relations: ['votes'],
    });

    for (const submission of pendingSubmissions) {
      await this.checkSubmissionThreshold(submission.submissionId);
    }

    this.logger.log(
      `Processed ${pendingSubmissions.length} pending submissions`,
    );
  }
}

