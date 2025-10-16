import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VotesService } from './votes.service';
import { Vote } from '../entities/vote.entity';
import { Submission } from '../entities/submission.entity';
import { User } from '../entities/user.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('VotesService', () => {
  let service: VotesService;
  let voteRepository: Repository<Vote>;
  let submissionRepository: Repository<Submission>;
  let userRepository: Repository<User>;

  const mockVoteRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockSubmissionRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VotesService,
        {
          provide: getRepositoryToken(Vote),
          useValue: mockVoteRepository,
        },
        {
          provide: getRepositoryToken(Submission),
          useValue: mockSubmissionRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<VotesService>(VotesService);
    voteRepository = module.get<Repository<Vote>>(getRepositoryToken(Vote));
    submissionRepository = module.get<Repository<Submission>>(
      getRepositoryToken(Submission),
    );
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPendingSubmissions', () => {
    it('should return pending submissions excluding user own submissions', async () => {
      const userId = 1;
      const mockSubmissions = [
        {
          submissionId: 1,
          signType: 'Stop Sign',
          description: 'Test',
          location: 'POINT(0 0)',
          imageUrl: '/image.jpg',
          status: 'pending',
          createdAt: new Date(),
          userId: 2,
          user: { username: 'testuser' },
          votes: [
            { voteValue: 1, weight: 1.0 },
            { voteValue: -1, weight: 1.0 },
          ],
        },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockSubmissions),
      };

      mockSubmissionRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );

      const result = await service.getPendingSubmissions(userId);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        submissionId: 1,
        totalVotes: 2,
        upvotes: 1,
        downvotes: 1,
        approvalRate: 50,
      });
    });
  });

  describe('castVote', () => {
    it('should successfully cast a vote', async () => {
      const userId = 1;
      const castVoteDto = { submissionId: 1, voteValue: 1 as 1 };

      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        userId: 2,
        user: { username: 'submitter' },
      };

      const mockVoter = {
        userId: 1,
        username: 'voter',
        reputation: 500,
        expertiseLevel: 50,
      };

      const mockVote = {
        voteId: 1,
        submissionId: 1,
        userId: 1,
        voteValue: 1,
        weight: 1.35,
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);
      mockUserRepository.findOne.mockResolvedValue(mockVoter);
      mockVoteRepository.findOne.mockResolvedValue(null);
      mockVoteRepository.create.mockReturnValue(mockVote);
      mockVoteRepository.save.mockResolvedValue(mockVote);

      jest
        .spyOn(service as any, 'checkSubmissionThreshold')
        .mockResolvedValue(undefined);

      const result = await service.castVote(userId, castVoteDto);

      expect(result.message).toBe('Vote cast successfully');
      expect(result.vote).toMatchObject(mockVote);
      expect(mockVoteRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if submission not found', async () => {
      const userId = 1;
      const castVoteDto = { submissionId: 999, voteValue: 1 as 1 };

      mockSubmissionRepository.findOne.mockResolvedValue(null);

      await expect(service.castVote(userId, castVoteDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if submission not pending', async () => {
      const userId = 1;
      const castVoteDto = { submissionId: 1, voteValue: 1 as 1 };

      const mockSubmission = {
        submissionId: 1,
        status: 'approved',
        userId: 2,
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);

      await expect(service.castVote(userId, castVoteDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if voting on own submission', async () => {
      const userId = 1;
      const castVoteDto = { submissionId: 1, voteValue: 1 as 1 };

      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        userId: 1,
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);

      await expect(service.castVote(userId, castVoteDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if already voted', async () => {
      const userId = 1;
      const castVoteDto = { submissionId: 1, voteValue: 1 as 1 };

      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        userId: 2,
        user: { username: 'submitter' },
      };

      const mockVoter = {
        userId: 1,
        username: 'voter',
        reputation: 500,
        expertiseLevel: 50,
      };

      const existingVote = { voteId: 1, submissionId: 1, userId: 1 };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);
      mockUserRepository.findOne.mockResolvedValue(mockVoter);
      mockVoteRepository.findOne.mockResolvedValue(existingVote);

      await expect(service.castVote(userId, castVoteDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('checkSubmissionThreshold', () => {
    it('should auto-approve submission with >70% approval and 5+ votes', async () => {
      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        createdAt: new Date(),
        votes: [
          { voteValue: 1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
        ],
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);
      mockSubmissionRepository.save.mockResolvedValue({
        ...mockSubmission,
        status: 'approved',
      });

      await service.checkSubmissionThreshold(1);

      expect(mockSubmissionRepository.save).toHaveBeenCalled();
      expect(mockSubmission.status).toBe('approved');
    });

    it('should auto-reject submission with <30% approval', async () => {
      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        createdAt: new Date(),
        votes: [
          { voteValue: -1, weight: 1.0 },
          { voteValue: -1, weight: 1.0 },
          { voteValue: -1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
        ],
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);
      mockSubmissionRepository.save.mockResolvedValue({
        ...mockSubmission,
        status: 'rejected',
      });

      await service.checkSubmissionThreshold(1);

      expect(mockSubmissionRepository.save).toHaveBeenCalled();
      expect(mockSubmission.status).toBe('rejected');
    });

    it('should auto-approve 7-day-old submission with >70% approval', async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        createdAt: sevenDaysAgo,
        votes: [
          { voteValue: 1, weight: 1.0 },
          { voteValue: 1, weight: 1.0 },
          { voteValue: -1, weight: 1.0 },
        ],
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);
      mockSubmissionRepository.save.mockResolvedValue({
        ...mockSubmission,
        status: 'approved',
      });

      await service.checkSubmissionThreshold(1);

      expect(mockSubmissionRepository.save).toHaveBeenCalled();
      expect(mockSubmission.status).toBe('approved');
    });

    it('should not change status if threshold not met', async () => {
      const mockSubmission = {
        submissionId: 1,
        status: 'pending',
        createdAt: new Date(),
        votes: [
          { voteValue: 1, weight: 1.0 },
          { voteValue: -1, weight: 1.0 },
        ],
      };

      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);

      await service.checkSubmissionThreshold(1);

      expect(mockSubmissionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('processAllPendingSubmissions', () => {
    it('should process all pending submissions', async () => {
      const mockPendingSubmissions = [
        {
          submissionId: 1,
          status: 'pending',
          createdAt: new Date(),
          votes: [],
        },
        {
          submissionId: 2,
          status: 'pending',
          createdAt: new Date(),
          votes: [],
        },
      ];

      mockSubmissionRepository.find.mockResolvedValue(mockPendingSubmissions);
      jest
        .spyOn(service, 'checkSubmissionThreshold')
        .mockResolvedValue(undefined);

      await service.processAllPendingSubmissions();

      expect(service.checkSubmissionThreshold).toHaveBeenCalledTimes(2);
    });
  });
});

