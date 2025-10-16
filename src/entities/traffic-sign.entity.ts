import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Traffic sign entity representing actual traffic signs in the system
 * Types: regulatory, warning, informational
 * Status: active, obsolete, missing
 */
@Entity('traffic_signs')
export class TrafficSign {
  @PrimaryGeneratedColumn({ name: 'sign_id' })
  signId: number;

  @Column({ name: 'sign_type', type: 'varchar', length: 50 })
  signType: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  location: string;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: 'active' | 'obsolete' | 'missing';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

