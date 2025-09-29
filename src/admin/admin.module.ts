import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { SignType } from '../entities/sign-type.entity';
import { TrafficSign } from '../entities/traffic-sign.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SignType, TrafficSign])],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
