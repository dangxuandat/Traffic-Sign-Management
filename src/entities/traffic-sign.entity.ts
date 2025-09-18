import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { SignType } from './sign-type.entity';
import { User } from './user.entity';

export enum DataSourceType {
  SUBMISSION = 'submission',
  ADMIN = 'admin',
  IMPORT = 'import',
}

@Entity({ name: 'traffic_signs' })
export class TrafficSign {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => SignType, { nullable: false })
  @JoinColumn({ name: 'sign_type_id' })
  signType!: SignType;

  @Column({ type: 'geometry', spatialFeatureType: 'Point', srid: 4326 })
  @Index({ spatial: true })
  location!: string; // WKT or WKB handled by TypeORM driver

  @Column({ type: 'enum', enum: DataSourceType, default: DataSourceType.SUBMISSION })
  source!: DataSourceType;

  @Column({ type: 'text', default: 'active' })
  status!: string; // active|removed

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  createdBy?: User | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ type: 'text', nullable: true })
  osmFeatureId?: string | null;
}


