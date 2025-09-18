import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

export enum CoinTxType {
  REWARD_SUBMISSION = 'reward_submission',
  EARN_VOTE = 'earn_vote',
  SPEND_SUBMISSION = 'spend_submission',
  SPEND_MAP_ACCESS = 'spend_map_access',
  TOPUP = 'topup',
  ADJUSTMENT = 'adjustment',
  PENALTY = 'penalty',
}

@Entity({ name: 'coin_transactions' })
export class CoinTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  @Index('coin_tx_user_idx')
  user!: User;

  @Column({ type: 'enum', enum: CoinTxType })
  txType!: CoinTxType;

  @Column({ type: 'int' })
  amount!: number; // positive credit, negative debit

  @Column({ type: 'int', nullable: true })
  balanceAfter?: number | null;

  @Column({ type: 'text', nullable: true })
  refType?: string | null;

  @Column({ type: 'uuid', nullable: true })
  refId?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown> | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}


