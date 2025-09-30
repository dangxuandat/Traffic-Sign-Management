import { IsEnum, IsOptional, IsString, IsUUID, IsArray, IsUrl, ArrayMaxSize } from 'class-validator';
import { SubmissionAction } from '../../entities/submission.entity';

export class CreateSubmissionDto {
  @IsEnum(SubmissionAction)
  action!: SubmissionAction;

  @IsUUID()
  @IsOptional()
  targetSignId?: string;

  @IsUUID()
  @IsOptional()
  proposedSignTypeId?: string;

  @IsString()
  @IsOptional()
  proposedLocationWkt?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @ArrayMaxSize(5)
  @IsUrl({}, { each: true })
  @IsOptional()
  imageUrls?: string[];
}


