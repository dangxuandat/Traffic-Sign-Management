import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserWallet } from '../entities/user-wallet.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';

export interface SpendCoinsInput {
  userId: string;
  amount: number;
  refType?: string;
  refId?: string;
  metadata?: Record<string, unknown>;
}

export interface RewardCoinsInput extends SpendCoinsInput {}

export interface AdjustBalanceInput extends SpendCoinsInput {
  reason?: string;
}

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(UserWallet) private readonly walletsRepo: Repository<UserWallet>,
    @InjectRepository(CoinTransaction) private readonly txRepo: Repository<CoinTransaction>,
  ) {}

  public async getOrCreateWallet(userId: string): Promise<UserWallet> {
    let wallet = await this.walletsRepo.findOne({ where: { userId } });
    if (!wallet) {
      wallet = this.walletsRepo.create({ userId, balance: 20 });
      await this.walletsRepo.save(wallet);
    }
    return wallet;
  }

  public async getBalance(userId: string): Promise<{ balance: number }> {
    const wallet = await this.getOrCreateWallet(userId);
    return { balance: wallet.balance };
  }

  public async spendCoins(input: SpendCoinsInput): Promise<{ balance: number }> {
    if (input.amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    const wallet = await this.getOrCreateWallet(input.userId);
    if (wallet.balance < input.amount) {
      throw new BadRequestException('Insufficient balance');
    }
    wallet.balance -= input.amount;
    await this.walletsRepo.save(wallet);
    await this.txRepo.save(
      this.txRepo.create({
        user: { id: input.userId } as any,
        txType: 'spend_submission' as any,
        amount: -input.amount,
        balanceAfter: wallet.balance,
        refType: input.refType,
        refId: input.refId,
        metadata: input.metadata ?? null,
      }),
    );
    return { balance: wallet.balance };
  }

  public async rewardCoins(input: RewardCoinsInput): Promise<{ balance: number }> {
    if (input.amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    const wallet = await this.getOrCreateWallet(input.userId);
    wallet.balance += input.amount;
    await this.walletsRepo.save(wallet);
    await this.txRepo.save(
      this.txRepo.create({
        user: { id: input.userId } as any,
        txType: 'reward_submission' as any,
        amount: input.amount,
        balanceAfter: wallet.balance,
        refType: input.refType,
        refId: input.refId,
        metadata: input.metadata ?? null,
      }),
    );
    return { balance: wallet.balance };
  }

  public async adjustBalance(input: AdjustBalanceInput): Promise<{ balance: number }> {
    if (input.amount === 0) {
      throw new BadRequestException('Adjustment cannot be zero');
    }
    const wallet = await this.getOrCreateWallet(input.userId);
    wallet.balance += input.amount;
    await this.walletsRepo.save(wallet);
    await this.txRepo.save(
      this.txRepo.create({
        user: { id: input.userId } as any,
        txType: (input.amount > 0 ? 'adjustment' : 'penalty') as any,
        amount: input.amount,
        balanceAfter: wallet.balance,
        refType: input.refType ?? 'admin_adjustment',
        refId: input.refId,
        metadata: { ...(input.metadata ?? {}), reason: input.reason },
      }),
    );
    return { balance: wallet.balance };
  }

  public async listTransactions(userId: string, limit = 50): Promise<CoinTransaction[]> {
    return this.txRepo.find({ where: { user: { id: userId } as any }, order: { createdAt: 'DESC' }, take: limit });
  }
}


