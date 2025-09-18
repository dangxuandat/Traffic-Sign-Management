import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum SignCategory {
  REGULATORY = 'regulatory',
  WARNING = 'warning',
  INFORMATIONAL = 'informational',
  OTHER = 'other',
}

@Entity({ name: 'sign_types' })
export class SignType {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text', unique: true })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'enum', enum: SignCategory })
  category!: SignCategory;

  @Column({ type: 'text', nullable: true })
  description?: string | null;
}


