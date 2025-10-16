import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SubmissionsService } from './submissions.service';
import { AiDetectionService } from './services/ai-detection.service';
import { Submission } from '../entities/submission.entity';
import { User } from '../entities/user.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';
import { CreateSubmissionDto } from './dto';

describe('SubmissionsService', () => {
  let service: SubmissionsService;
  let submissionRepository: Repository<Submission>;
  let userRepository: Repository<User>;
  let coinTransactionRepository: Repository<CoinTransaction>;
  let dataSource: DataSource;
  let aiDetectionService: AiDetectionService;

  const mockUser: User = {
    userId: 1,
    username: 'testuser',
    email: 'test@example.com',
    passwordHash: 'hash',
    role: 'user',
    reputation: 0,
    expertiseLevel: 0,
    coinBalance: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
    submissions: [],
    votes: [],
    adminActions: [],
    coinTransactions: [],
  };

  const mockSubmission: Submission = {
    submissionId: 1,
    userId: 1,
    signType: 'STOP',
    description: 'Stop sign at intersection',
    location: 'POINT(10.123 20.456)',
    imageUrl: '/uploads/test.jpg',
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
    user: mockUser,
    votes: [],
    adminActions: [],
  };

  const mockSubmissionRepository = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockCoinTransactionRepository = {
    create: jest.fn(),
  };

  const mockQueryRunner = {
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: {
      findOne: jest.fn(),
      save: jest.fn(),
    },
  };

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
  };

  const mockAiDetectionService = {
    detectSign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmissionsService,
        {
          provide: getRepositoryToken(Submission),
          useValue: mockSubmissionRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(CoinTransaction),
          useValue: mockCoinTransactionRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
        {
          provide: AiDetectionService,
          useValue: mockAiDetectionService,
        },
      ],
    }).compile();

    service = module.get<SubmissionsService>(SubmissionsService);
    submissionRepository = module.get<Repository<Submission>>(getRepositoryToken(Submission));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    coinTransactionRepository = module.get<Repository<CoinTransaction>>(
      getRepositoryToken(CoinTransaction),
    );
    dataSource = module.get<DataSource>(DataSource);
    aiDetectionService = module.get<AiDetectionService>(AiDetectionService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createSubmission', () => {
    const createSubmissionDto: CreateSubmissionDto = {
      signType: 'STOP',
      description: 'Stop sign at intersection',
      latitude: 20.456,
      longitude: 10.123,
    };

    it('should successfully create a submission and deduct coins', async () => {
      mockQueryRunner.manager.findOne.mockResolvedValue({ ...mockUser });
      mockQueryRunner.manager.save
        .mockResolvedValueOnce(mockSubmission) // save submission
        .mockResolvedValueOnce(mockUser) // save user
        .mockResolvedValueOnce({}); // save coin transaction

      const result = await service.createSubmission(1, createSubmissionDto);

      expect(result).toBeDefined();
      expect(mockQueryRunner.connect).toHaveBeenCalled();
      expect(mockQueryRunner.startTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });

    it('should throw BadRequestException if user has insufficient coins', async () => {
      const poorUser = { ...mockUser, coinBalance: 3 };
      mockQueryRunner.manager.findOne.mockResolvedValue(poorUser);

      await expect(service.createSubmission(1, createSubmissionDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createSubmission(1, createSubmissionDto)).rejects.toThrow(
        'Insufficient coins',
      );
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
    });

    it('should throw BadRequestException if user not found', async () => {
      mockQueryRunner.manager.findOne.mockResolvedValue(null);

      await expect(service.createSubmission(1, createSubmissionDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.createSubmission(1, createSubmissionDto)).rejects.toThrow(
        'User not found',
      );
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
    });

    it('should rollback transaction on error', async () => {
      mockQueryRunner.manager.findOne.mockResolvedValue(mockUser);
      mockQueryRunner.manager.save.mockRejectedValue(new Error('Database error'));

      await expect(service.createSubmission(1, createSubmissionDto)).rejects.toThrow(
        InternalServerErrorException,
      );
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  describe('getUserSubmissions', () => {
    it('should return user submissions', async () => {
      mockSubmissionRepository.find.mockResolvedValue([mockSubmission]);

      const result = await service.getUserSubmissions(1);

      expect(result).toEqual([mockSubmission]);
      expect(mockSubmissionRepository.find).toHaveBeenCalledWith({
        where: { userId: 1 },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('getAllSubmissions', () => {
    it('should return all submissions with user relations', async () => {
      mockSubmissionRepository.find.mockResolvedValue([mockSubmission]);

      const result = await service.getAllSubmissions();

      expect(result).toEqual([mockSubmission]);
      expect(mockSubmissionRepository.find).toHaveBeenCalledWith({
        relations: ['user'],
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('getSubmissionById', () => {
    it('should return submission by ID', async () => {
      mockSubmissionRepository.findOne.mockResolvedValue(mockSubmission);

      const result = await service.getSubmissionById(1);

      expect(result).toEqual(mockSubmission);
      expect(mockSubmissionRepository.findOne).toHaveBeenCalledWith({
        where: { submissionId: 1 },
        relations: ['user'],
      });
    });

    it('should throw BadRequestException if submission not found', async () => {
      mockSubmissionRepository.findOne.mockResolvedValue(null);

      await expect(service.getSubmissionById(999)).rejects.toThrow(BadRequestException);
      await expect(service.getSubmissionById(999)).rejects.toThrow('Submission not found');
    });
  });

  describe('detectSignFromImage', () => {
    it('should call AI detection service', async () => {
      const mockFile = {
        buffer: Buffer.from('test'),
        originalname: 'test.jpg',
      } as Express.Multer.File;

      const mockDetection = { signType: 'STOP', confidence: 0.95 };
      mockAiDetectionService.detectSign.mockResolvedValue(mockDetection);

      const result = await service.detectSignFromImage(mockFile);

      expect(result).toEqual(mockDetection);
      expect(mockAiDetectionService.detectSign).toHaveBeenCalledWith(
        mockFile.buffer,
        mockFile.originalname,
      );
    });
  });
});


