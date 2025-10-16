import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthService } from './auth.service';
import { User } from '../entities/user.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';
import { RegisterDto, LoginDto } from './dto';

// Mock bcrypt module
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let coinTransactionRepository: Repository<CoinTransaction>;
  let jwtService: JwtService;
  let dataSource: DataSource;

  const mockUser: User = {
    userId: 1,
    username: 'testuser',
    email: 'test@example.com',
    passwordHash: 'hashedPassword',
    role: 'user',
    reputation: 0,
    expertiseLevel: 0,
    coinBalance: 20,
    createdAt: new Date(),
    updatedAt: new Date(),
    submissions: [],
    votes: [],
    adminActions: [],
    coinTransactions: [],
  };

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockCoinTransactionRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const mockQueryRunner = {
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: {
      save: jest.fn(),
    },
  };

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(CoinTransaction),
          useValue: mockCoinTransactionRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    coinTransactionRepository = module.get<Repository<CoinTransaction>>(
      getRepositoryToken(CoinTransaction),
    );
    jwtService = module.get<JwtService>(JwtService);
    dataSource = module.get<DataSource>(DataSource);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const registerDto: RegisterDto = {
      username: 'newuser',
      email: 'newuser@example.com',
      password: 'Password123',
    };

    it('should successfully register a new user', async () => {
      const bcrypt = require('bcrypt');
      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue(mockUser);
      mockQueryRunner.manager.save.mockResolvedValueOnce(mockUser);
      mockCoinTransactionRepository.create.mockReturnValue({
        transactionId: 1,
        userId: mockUser.userId,
        amount: 20,
        transactionType: 'topup',
        description: 'Initial registration bonus',
      });

      bcrypt.hash.mockResolvedValue('hashedPassword');

      const result = await service.register(registerDto);

      expect(result.user).toBeDefined();
      expect(result.accessToken).toBe('mock-jwt-token');
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: [{ username: registerDto.username }, { email: registerDto.email }],
      });
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });

    it('should throw ConflictException if username already exists', async () => {
      const existingUser = { ...mockUser, username: registerDto.username };
      mockUserRepository.findOne.mockResolvedValue(existingUser);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
      await expect(service.register(registerDto)).rejects.toThrow('Username already exists');
    });

    it('should throw ConflictException if email already exists', async () => {
      const existingUser = { ...mockUser, username: 'differentuser' };
      mockUserRepository.findOne.mockResolvedValue(existingUser);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
      await expect(service.register(registerDto)).rejects.toThrow('Email already exists');
    });

    it('should rollback transaction on error', async () => {
      const bcrypt = require('bcrypt');
      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue(mockUser);
      mockQueryRunner.manager.save.mockRejectedValueOnce(new Error('Database error'));

      bcrypt.hash.mockResolvedValue('hashedPassword');

      await expect(service.register(registerDto)).rejects.toThrow(InternalServerErrorException);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      username: 'testuser',
      password: 'Password123',
    };

    it('should successfully login a user', async () => {
      const bcrypt = require('bcrypt');
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result.user).toBeDefined();
      expect(result.user.passwordHash).toBeUndefined();
      expect(result.accessToken).toBe('mock-jwt-token');
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { username: loginDto.username },
      });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginDto)).rejects.toThrow('Invalid credentials');
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      const bcrypt = require('bcrypt');
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginDto)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('validateUser', () => {
    it('should return user without password hash', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.validateUser(1);

      expect(result).toBeDefined();
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { userId: 1 },
        select: ['userId', 'username', 'email', 'role', 'reputation', 'expertiseLevel', 'coinBalance'],
      });
    });

    it('should return null if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.validateUser(999);

      expect(result).toBeNull();
    });
  });
});

