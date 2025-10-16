import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { Submission } from './submission.entity';

/**
 * Vote entity representing user votes on submissions
 * Vote values: -1 (downvote), 1 (upvote)
 */
@Entity('votes')
@Unique(['submissionId', 'userId'])
export class Vote {
  @PrimaryGeneratedColumn({ name: 'vote_id' })
  voteId: number;

  @Column({ name: 'submission_id', type: 'int' })
  submissionId: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'vote_value', type: 'int' })
  voteValue: -1 | 1;

  @Column({ type: 'float', default: 1.0 })
  weight: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Submission, (submission) => submission.votes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'submission_id' })
  submission: Submission;

  @ManyToOne(() => User, (user) => user.votes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}

