import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../entities/user.entity';
import { UserProfile } from '../entities/user-profile.entity';
import { UserWallet } from '../entities/user-wallet.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(UserProfile) private readonly profilesRepo: Repository<UserProfile>,
    @InjectRepository(UserWallet) private readonly walletsRepo: Repository<UserWallet>,
    private readonly jwtService: JwtService,
  ) {}

  public async register(dto: RegisterDto) {
    const existing = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already in use');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepo.create({ email: dto.email, passwordHash, role: UserRole.USER, status: UserStatus.ACTIVE });
    await this.usersRepo.save(user);
    const profile = this.profilesRepo.create({ userId: user.id, user, displayName: dto.fullName, avatarUrl: null, reputationScore: '0' });
    await this.profilesRepo.save(profile);
    const wallet = this.walletsRepo.create({ userId: user.id, user, balance: 20 });
    await this.walletsRepo.save(wallet);
    const token = await this.issueToken(user);
    return { accessToken: token, user: { id: user.id, email: user.email, role: user.role } };
  }

  public async login(dto: LoginDto) {
    const user = await this.usersRepo.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const token = await this.issueToken(user);
    return { accessToken: token, user: { id: user.id, email: user.email, role: user.role } };
  }

  private async issueToken(user: User): Promise<string> {
    const payload = { sub: user.id, email: user.email, role: user.role } as const;
    return this.jwtService.signAsync(payload);
  }
}


