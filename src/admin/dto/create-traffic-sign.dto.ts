import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DataSourceType } from '../../entities/traffic-sign.entity';

export class LocationDto {
  @IsNotEmpty()
  latitude!: number;

  @IsNotEmpty()
  longitude!: number;
}

export class CreateTrafficSignDto {
  @IsUUID()
  @IsNotEmpty()
  signTypeId!: string;

  @ValidateNested()
  @Type(() => LocationDto)
  location!: LocationDto;

  @IsEnum(DataSourceType)
  @IsOptional()
  source?: DataSourceType;

  @IsString()
  @IsOptional()
  osmFeatureId?: string;
}
