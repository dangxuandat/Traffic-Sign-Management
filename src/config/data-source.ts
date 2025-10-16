import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import {
  User,
  TrafficSign,
  Submission,
  Vote,
  AdminAction,
  CoinTransaction,
} from '../entities';

// Load environment variables
config();

/**
 * DataSource configuration for TypeORM CLI
 * Used for running migrations and other CLI operations
 */
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'traffic_sign_db',
  entities: [User, TrafficSign, Submission, Vote, AdminAction, CoinTransaction],
  migrations: ['dist/migrations/*.js'],
  synchronize: false,
  logging: true,
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;

