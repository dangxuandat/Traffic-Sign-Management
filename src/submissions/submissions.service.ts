import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Submission, SubmissionAction, SubmissionStatus } from '../entities/submission.entity';
import { SubmissionImage } from '../entities/submission-image.entity';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { RemoveSubmissionDto } from './dto/remove-submission.dto';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class SubmissionsService {
  constructor(
    @InjectRepository(Submission) private readonly submissionsRepo: Repository<Submission>,
    @InjectRepository(SubmissionImage) private readonly imagesRepo: Repository<SubmissionImage>,
    private readonly walletService: WalletService,
  ) {}

  public async create(userId: string, dto: CreateSubmissionDto) {
    if (dto.action === SubmissionAction.ADD) {
      if (!dto.proposedSignTypeId || !dto.proposedLocationWkt) {
        throw new BadRequestException('proposedSignTypeId and proposedLocationWkt are required for ADD');
      }
    } else if (dto.action === SubmissionAction.UPDATE || dto.action === SubmissionAction.REMOVE) {
      if (!dto.targetSignId) {
        throw new BadRequestException('targetSignId is required for UPDATE/REMOVE');
      }
    }

    await this.walletService.spendCoins({ userId, amount: 2, refType: 'submission', metadata: { action: dto.action } });

    const submission = this.submissionsRepo.create({
      user: { id: userId } as any,
      action: dto.action,
      targetSign: dto.targetSignId ? ({ id: dto.targetSignId } as any) : null,
      proposedSignType: dto.proposedSignTypeId ? ({ id: dto.proposedSignTypeId } as any) : null,
      proposedLocation: dto.proposedLocationWkt ?? null,
      description: dto.description ?? null,
      status: SubmissionStatus.PENDING,
    });
    await this.submissionsRepo.save(submission);

    if (dto.imageUrls?.length) {
      const images = dto.imageUrls.map((url) => this.imagesRepo.create({ submission: submission as any, url }));
      await this.imagesRepo.save(images);
    }
    return submission;
  }

  public async update(userId: string, submissionId: string, dto: UpdateSubmissionDto) {
    const submission = await this.submissionsRepo.findOne({ where: { id: submissionId }, relations: ['user'] });
    if (!submission || submission.user.id !== userId) {
      throw new BadRequestException('Submission not found or not owned by user');
    }
    submission.description = dto.description ?? submission.description;
    await this.submissionsRepo.save(submission);
    if (dto.imageUrls) {
      await this.imagesRepo.delete({ submission: { id: submissionId } as any });
      const images = dto.imageUrls.map((url) => this.imagesRepo.create({ submission: submission as any, url }));
      await this.imagesRepo.save(images);
    }
    return submission;
  }

  public async remove(userId: string, submissionId: string, dto: RemoveSubmissionDto) {
    const submission = await this.submissionsRepo.findOne({ where: { id: submissionId }, relations: ['user'] });
    if (!submission || submission.user.id !== userId) {
      throw new BadRequestException('Submission not found or not owned by user');
    }
    await this.submissionsRepo.delete({ id: submissionId });
    return { deleted: true };
  }
}


