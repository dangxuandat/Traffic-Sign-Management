import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { TrafficSign } from './traffic-sign.entity';
import { SignType } from './sign-type.entity';
import { Vote } from './vote.entity';

export enum SubmissionAction {
  ADD = 'add',
  UPDATE = 'update',
  REMOVE = 'remove',
}

export enum SubmissionStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  UNDER_REVIEW = 'under_review',
  EXPIRED = 'expired',
}

@Entity({ name: 'submissions' })
export class Submission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'enum', enum: SubmissionAction })
  action!: SubmissionAction;

  @ManyToOne(() => TrafficSign, { nullable: true })
  @JoinColumn({ name: 'target_sign_id' })
  targetSign?: TrafficSign | null;

  @ManyToOne(() => SignType, { nullable: true })
  @JoinColumn({ name: 'proposed_sign_type_id' })
  proposedSignType?: SignType | null;

  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326, nullable: true })
  @Index({ spatial: true })
  proposedLocation?: string | null;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @ManyToOne(() => SignType, { nullable: true })
  @JoinColumn({ name: 'ai_label_id' })
  aiLabel?: SignType | null;

  @Column({ type: 'numeric', precision: 4, scale: 3, nullable: true })
  aiConfidence?: string | null;

  @Column({ type: 'enum', enum: SubmissionStatus, default: SubmissionStatus.PENDING })
  status!: SubmissionStatus;

  @Column({ type: 'int', default: 0 })
  votesCount!: number;

  @Column({ type: 'numeric', precision: 8, scale: 3, default: 0 })
  voteScore!: string;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  votingOpenedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  votingClosedAt?: Date | null;

  @Column({ type: 'text', nullable: true })
  thresholdApplied?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Vote, (vote) => vote.submission)
  votes?: Vote[];
}


