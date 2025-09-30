import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminReview, AdminDecision } from '../entities/admin-review.entity';
import { Submission, SubmissionStatus } from '../entities/submission.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(AdminReview) private readonly reviewsRepo: Repository<AdminReview>,
    @InjectRepository(Submission) private readonly submissionsRepo: Repository<Submission>,
  ) {}

  public async listPending() {
    return this.submissionsRepo.find({ where: { status: SubmissionStatus.PENDING } });
  }

  public async decide(adminId: string, submissionId: string, decision: AdminDecision, reason?: string) {
    const submission = await this.submissionsRepo.findOne({ where: { id: submissionId } });
    if (!submission) {
      throw new BadRequestException('Submission not found');
    }
    const review = this.reviewsRepo.create({
      admin: { id: adminId } as any,
      submission: { id: submissionId } as any,
      decision,
      reason: reason ?? null,
    });
    await this.reviewsRepo.save(review);

    if (decision === 'accept' || decision === 'override_accept') {
      submission.status = SubmissionStatus.ACCEPTED;
    } else if (decision === 'reject' || (decision as string) === 'override_reject') {
      submission.status = SubmissionStatus.REJECTED;
    }
    await this.submissionsRepo.save(submission);
    return { ok: true };
  }
}


