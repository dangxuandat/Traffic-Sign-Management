import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Submission } from './submission.entity';
import { Vote } from './vote.entity';
import { AdminAction } from './admin-action.entity';
import { CoinTransaction } from './coin-transaction.entity';

/**
 * User entity representing system users
 * Roles: user, admin, staff
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id' })
  userId: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'text' })
  passwordHash: string;

  @Column({ type: 'varchar', length: 20, default: 'user' })
  role: 'user' | 'admin' | 'staff';

  @Column({ type: 'int', default: 0 })
  reputation: number;

  @Column({ name: 'expertise_level', type: 'int', default: 0 })
  expertiseLevel: number;

  @Column({ name: 'coin_balance', type: 'int', default: 20 })
  coinBalance: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => Submission, (submission) => submission.user)
  submissions: Submission[];

  @OneToMany(() => Vote, (vote) => vote.user)
  votes: Vote[];

  @OneToMany(() => AdminAction, (action) => action.admin)
  adminActions: AdminAction[];

  @OneToMany(() => CoinTransaction, (transaction) => transaction.user)
  coinTransactions: CoinTransaction[];
}

