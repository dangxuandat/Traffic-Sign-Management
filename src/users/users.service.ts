import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserProfile } from '../entities/user-profile.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(UserProfile) private readonly profilesRepo: Repository<UserProfile>,
  ) {}

  public async getProfile(userId: string) {
    const profile = await this.profilesRepo.findOne({ where: { userId } });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    return {
      id: user?.id,
      email: user?.email,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      reputationScore: profile.reputationScore,
    };
  }

  public async updateProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.profilesRepo.findOne({ where: { userId } });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    if (dto.fullName !== undefined) {
      profile.displayName = dto.fullName;
    }
    if (dto.avatarUrl !== undefined) {
      profile.avatarUrl = dto.avatarUrl;
    }
    await this.profilesRepo.save(profile);
    return { ok: true } as const;
  }
}


