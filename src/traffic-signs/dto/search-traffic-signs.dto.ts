import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { SignCategory } from '../../entities/sign-type.entity';

export class SearchTrafficSignsDto {
  @IsNumber()
  @Type(() => Number)
  latitude!: number;

  @IsNumber()
  @Type(() => Number)
  longitude!: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  @Min(0.1)
  @Max(50)
  radius?: number = 5; // Default 5km

  @IsUUID()
  @IsOptional()
  signTypeId?: string;

  @IsEnum(SignCategory)
  @IsOptional()
  category?: SignCategory;

  @IsString()
  @IsOptional()
  search?: string; // Search by sign name or description
}
