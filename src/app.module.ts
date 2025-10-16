import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { randomUUID } from 'node:crypto';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { VotesModule } from './votes/votes.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

/**
 * Root application module
 * Configures global modules and imports
 */
@Module({
  imports: [
    // Global configuration module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Request logging
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: true,
        transport: process.env.NODE_ENV !== 'production' ? {
          target: 'pino-pretty',
          options: { singleLine: true, translateTime: 'SYS:standard' },
        } : undefined,
        genReqId: (req) => (req.headers['x-request-id'] as string) ?? randomUUID(),
        serializers: {
          req(req) {
            return {
              id: (req as any).id,
              method: req.method,
              url: req.url,
              headers: {
                'x-request-id': req.headers['x-request-id'],
                'user-agent': req.headers['user-agent'],
              },
            };
          },
          res(res) {
            return { statusCode: res.statusCode };
          },
        },
      },
    }),
    // Database module with TypeORM
    DatabaseModule,
    // Schedule module for cron jobs
    ScheduleModule.forRoot(),
    // Authentication module
    AuthModule,
    // Submissions module
    SubmissionsModule,
    // Votes module
    VotesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global JWT authentication guard
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
