import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Submission } from './submission.entity';
import { User } from './user.entity';

@Entity({ name: 'votes' })
@Unique(['submission', 'voter'])
export class Vote {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Submission, (s) => s.votes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'submission_id' })
  submission!: Submission;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'voter_id' })
  voter!: User;

  @Column({ type: 'smallint' })
  value!: number; // -1 or 1

  @Column({ type: 'numeric', precision: 6, scale: 3 })
  weight!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  proximityMeters?: string | null;

  @Column({ type: 'numeric', precision: 3, scale: 2, nullable: true })
  expertiseScore?: string | null;

  @Column({ type: 'numeric', precision: 6, scale: 3, nullable: true })
  reputationScore?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}


