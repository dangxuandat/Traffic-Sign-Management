import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';
import { RegisterDto, LoginDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

/**
 * Authentication service handling user registration and login
 */
@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 10;
  private readonly INITIAL_COIN_BALANCE = 20;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CoinTransaction)
    private readonly coinTransactionRepository: Repository<CoinTransaction>,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Register a new user with initial coin balance
   */
  async register(registerDto: RegisterDto): Promise<{ user: User; accessToken: string }> {
    const { username, email, password } = registerDto;

    // Check if username or email already exists
    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }],
    });

    if (existingUser) {
      if (existingUser.username === username) {
        throw new ConflictException('Username already exists');
      }
      throw new ConflictException('Email already exists');
    }

    // Use transaction to ensure atomicity
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Hash password
      const passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);

      // Create user
      const user = this.userRepository.create({
        username,
        email,
        passwordHash,
        coinBalance: this.INITIAL_COIN_BALANCE,
        role: 'user',
      });

      const savedUser = await queryRunner.manager.save(user);

      // Create initial coin transaction
      const coinTransaction = this.coinTransactionRepository.create({
        userId: savedUser.userId,
        amount: this.INITIAL_COIN_BALANCE,
        transactionType: 'topup',
        description: 'Initial registration bonus',
      });

      await queryRunner.manager.save(coinTransaction);

      await queryRunner.commitTransaction();

      // Generate JWT token
      const accessToken = this.generateToken(savedUser);

      // Remove password hash from response
      const { passwordHash: _, ...userWithoutPassword } = savedUser;

      return { user: userWithoutPassword as User, accessToken };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to register user');
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Login user and return JWT token
   */
  async login(loginDto: LoginDto): Promise<{ user: User; accessToken: string }> {
    const { username, password } = loginDto;

    // Find user by username
    const user = await this.userRepository.findOne({
      where: { username },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT token
    const accessToken = this.generateToken(user);

    // Remove password hash from response
    const { passwordHash: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword as User, accessToken };
  }

  /**
   * Validate user by ID (used by JWT strategy)
   */
  async validateUser(userId: number): Promise<User | null> {
    return this.userRepository.findOne({
      where: { userId },
      select: ['userId', 'username', 'email', 'role', 'reputation', 'expertiseLevel', 'coinBalance'],
    });
  }

  /**
   * Generate JWT access token
   */
  private generateToken(user: User): string {
    const payload: JwtPayload = {
      sub: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }
}

