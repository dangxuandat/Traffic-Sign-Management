import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Vote } from './vote.entity';
import { AdminAction } from './admin-action.entity';

/**
 * Submission entity representing user-submitted traffic sign reports
 * Status: pending, approved, rejected
 */
@Entity('submissions')
export class Submission {
  @PrimaryGeneratedColumn({ name: 'submission_id' })
  submissionId: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'sign_type', type: 'varchar', length: 50, nullable: true })
  signType: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: string | null;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl: string | null;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Vote, (vote) => vote.submission)
  votes: Vote[];

  @OneToMany(() => AdminAction, (action) => action.submission)
  adminActions: AdminAction[];
}

