import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import { UserProfile } from '../entities/user-profile.entity';
import { User } from '../entities/user.entity';
import { UserExpertise } from '../entities/user-expertise.entity';
import { SignType } from '../entities/sign-type.entity';
import { TrafficSign } from '../entities/traffic-sign.entity';
import { Submission } from '../entities/submission.entity';
import { SubmissionImage } from '../entities/submission-image.entity';
import { Vote } from '../entities/vote.entity';
import { AdminReview } from '../entities/admin-review.entity';
import { UserWallet } from '../entities/user-wallet.entity';
import { CoinTransaction } from '../entities/coin-transaction.entity';
import { Payment } from '../entities/payment.entity';
import { Notification } from '../entities/notification.entity';

const AppDataSource: DataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'Dattncdt1!',
  database: process.env.DB_NAME || 'postgres',
  synchronize: false,
  logging: process.env.TYPEORM_LOGGING === 'true',
  entities: [
    User,
    UserProfile,
    UserExpertise,
    SignType,
    TrafficSign,
    Submission,
    SubmissionImage,
    Vote,
    AdminReview,
    UserWallet,
    CoinTransaction,
    Payment,
    Notification,
  ],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  namingStrategy: new SnakeNamingStrategy(),
});

export default AppDataSource;


