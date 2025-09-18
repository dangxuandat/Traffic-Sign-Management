import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Submission } from './submission.entity';
import { User } from './user.entity';

export enum AdminDecision {
  ACCEPT = 'accept',
  REJECT = 'reject',
  OVERRIDE_ACCEPT = 'override_accept',
  OVERRIDE_REJECT = 'override_reject',
}

@Entity({ name: 'admin_reviews' })
export class AdminReview {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Submission, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'submission_id' })
  submission!: Submission;

  @ManyToOne(() => User, { nullable: false, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'admin_id' })
  admin!: User;

  @Column({ type: 'enum', enum: AdminDecision })
  decision!: AdminDecision;

  @Column({ type: 'text', nullable: true })
  reason?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}


