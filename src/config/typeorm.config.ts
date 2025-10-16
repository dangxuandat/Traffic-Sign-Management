import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import {
  User,
  TrafficSign,
  Submission,
  Vote,
  AdminAction,
  CoinTransaction,
} from '../entities';

/**
 * TypeORM configuration factory
 * Creates database connection options from environment variables
 */
export const getTypeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('DB_HOST', 'localhost'),
  port: configService.get<number>('DB_PORT', 5432),
  username: configService.get<string>('DB_USERNAME', 'postgres'),
  password: configService.get<string>('DB_PASSWORD', 'postgres'),
  database: configService.get<string>('DB_DATABASE', 'traffic_sign_db'),
  entities: [User, TrafficSign, Submission, Vote, AdminAction, CoinTransaction],
  synchronize: configService.get<boolean>('DB_SYNCHRONIZE', false),
  logging: configService.get<boolean>('DB_LOGGING', true),
  migrations: ['dist/migrations/*.js'],
  migrationsRun: false,
  ssl: configService.get<boolean>('DB_SSL', false)
    ? { rejectUnauthorized: false }
    : false,
});

