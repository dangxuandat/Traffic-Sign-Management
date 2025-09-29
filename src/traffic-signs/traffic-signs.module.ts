import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignType } from '../entities/sign-type.entity';
import { TrafficSign } from '../entities/traffic-sign.entity';
import { TrafficSignsService } from './traffic-signs.service';
import { TrafficSignsController } from './traffic-signs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SignType, TrafficSign])],
  controllers: [TrafficSignsController],
  providers: [TrafficSignsService],
  exports: [TrafficSignsService],
})
export class TrafficSignsModule {}
