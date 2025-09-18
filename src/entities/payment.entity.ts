import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'payments' })
@Unique(['providerTxId'])
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'text' })
  provider!: string;

  @Column({ type: 'text', nullable: true })
  providerTxId?: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  amountUsd!: string;

  @Column({ type: 'int' })
  coinsCredited!: number;

  @Column({ type: 'text' })
  status!: string; // pending|succeeded|failed

  @Column({ type: 'text', nullable: true })
  receiptUrl?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}


