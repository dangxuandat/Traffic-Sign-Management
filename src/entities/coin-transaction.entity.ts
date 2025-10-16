import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

/**
 * Coin transaction entity tracking TSL Coin transactions
 * Transaction types: earn, spend, topup, penalty
 */
@Entity('coin_transactions')
export class CoinTransaction {
  @PrimaryGeneratedColumn({ name: 'transaction_id' })
  transactionId: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ type: 'int' })
  amount: number;

  @Column({ name: 'transaction_type', type: 'varchar', length: 20 })
  transactionType: 'earn' | 'spend' | 'topup' | 'penalty';

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.coinTransactions)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

