import { IsOptional, IsString, IsUUID, IsArray, IsUrl, ArrayMaxSize } from 'class-validator';

export class UpdateSubmissionDto {
  @IsUUID()
  targetSignId!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @ArrayMaxSize(5)
  @IsUrl({}, { each: true })
  @IsOptional()
  imageUrls?: string[];
}


