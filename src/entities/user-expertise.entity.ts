import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity';
import { SignType } from './sign-type.entity';

@Entity({ name: 'user_expertises' })
export class UserExpertise {
  @PrimaryColumn('uuid')
  userId!: string;

  @PrimaryColumn('uuid')
  signTypeId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => SignType, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sign_type_id' })
  signType!: SignType;

  @Column({ type: 'numeric', precision: 3, scale: 2, default: 0 })
  expertiseLevel!: string;
}


