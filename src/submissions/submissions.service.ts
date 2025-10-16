import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Submission } from '../entities/submission.entity';
import { User } from '../entities/user.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';
import { CreateSubmissionDto } from './dto';
import { AiDetectionService } from './services/ai-detection.service';
import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * Submissions service handling traffic sign submission logic
 * Manages coin deduction, image upload, and AI detection
 */
@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);
  private readonly SUBMISSION_COST = 5;
  private readonly UPLOAD_DIR = 'uploads/submissions';

  constructor(
    @InjectRepository(Submission)
    private readonly submissionRepository: Repository<Submission>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CoinTransaction)
    private readonly coinTransactionRepository: Repository<CoinTransaction>,
    private readonly dataSource: DataSource,
    private readonly aiDetectionService: AiDetectionService,
  ) {
    this.ensureUploadDirectory();
  }

  /**
   * Create a new traffic sign submission
   * Deducts 5 coins from user balance in atomic transaction
   */
  async createSubmission(
    userId: number,
    createSubmissionDto: CreateSubmissionDto,
    imageFile?: Express.Multer.File,
  ): Promise<Submission> {
    const { signType, description, latitude, longitude } = createSubmissionDto;

    // Use transaction to ensure atomicity
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get user and check coin balance
      const user = await queryRunner.manager.findOne(User, {
        where: { userId },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      if (user.coinBalance < this.SUBMISSION_COST) {
        throw new BadRequestException(
          `Insufficient coins. You need ${this.SUBMISSION_COST} coins but have ${user.coinBalance}.`,
        );
      }

      // Upload image if provided
      let imageUrl: string | null = null;
      if (imageFile) {
        imageUrl = await this.saveImage(imageFile);
      }

      // Create PostGIS Point from latitude/longitude
      // Format: POINT(longitude latitude) - Note: longitude first!
      const location = `POINT(${longitude} ${latitude})`;

      // Create submission
      const submission = new Submission();
      submission.userId = userId;
      submission.signType = signType || null;
      submission.description = description || null;
      submission.location = location || null;
      submission.imageUrl = imageUrl;
      submission.status = 'pending';

      const savedSubmission = await queryRunner.manager.save(submission);

      // Deduct coins from user
      user.coinBalance -= this.SUBMISSION_COST;
      await queryRunner.manager.save(user);

      // Create coin transaction record
      const coinTransaction = this.coinTransactionRepository.create({
        userId,
        amount: -this.SUBMISSION_COST,
        transactionType: 'spend',
        description: `Traffic sign submission #${savedSubmission.submissionId}`,
      });

      await queryRunner.manager.save(coinTransaction);

      await queryRunner.commitTransaction();

      this.logger.log(
        `Submission ${savedSubmission.submissionId} created by user ${userId}. Coins deducted: ${this.SUBMISSION_COST}`,
      );

      return savedSubmission;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Failed to create submission: ${error.message}`, error.stack);

      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create submission');
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Get user's submissions
   */
  async getUserSubmissions(userId: number): Promise<Submission[]> {
    return this.submissionRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get all submissions (for admin)
   */
  async getAllSubmissions(): Promise<Submission[]> {
    return this.submissionRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get submission by ID
   */
  async getSubmissionById(submissionId: number): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { submissionId },
      relations: ['user'],
    });

    if (!submission) {
      throw new BadRequestException('Submission not found');
    }

    return submission;
  }

  /**
   * Detect sign from image using AI
   */
  async detectSignFromImage(imageFile: Express.Multer.File) {
    return this.aiDetectionService.detectSign(imageFile.buffer, imageFile.originalname);
  }

  /**
   * Save uploaded image to disk
   */
  private async saveImage(file: Express.Multer.File): Promise<string> {
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(this.UPLOAD_DIR, filename);

    await fs.writeFile(filepath, file.buffer);

    // Return relative URL path
    return `/uploads/submissions/${filename}`;
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureUploadDirectory() {
    try {
      await fs.mkdir(this.UPLOAD_DIR, { recursive: true });
      this.logger.log(`Upload directory ensured: ${this.UPLOAD_DIR}`);
    } catch (error) {
      this.logger.error(`Failed to create upload directory: ${error.message}`);
    }
  }
}

