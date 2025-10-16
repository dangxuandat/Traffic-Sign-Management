import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Submission } from './submission.entity';

/**
 * Admin action entity tracking administrative actions on submissions
 * Action types: approve, reject, override
 */
@Entity('admin_actions')
export class AdminAction {
  @PrimaryGeneratedColumn({ name: 'action_id' })
  actionId: number;

  @Column({ name: 'admin_id', type: 'int' })
  adminId: number;

  @Column({ name: 'submission_id', type: 'int' })
  submissionId: number;

  @Column({ name: 'action_type', type: 'varchar', length: 20 })
  actionType: 'approve' | 'reject' | 'override';

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.adminActions)
  @JoinColumn({ name: 'admin_id' })
  admin: User;

  @ManyToOne(() => Submission, (submission) => submission.adminActions)
  @JoinColumn({ name: 'submission_id' })
  submission: Submission;
}

