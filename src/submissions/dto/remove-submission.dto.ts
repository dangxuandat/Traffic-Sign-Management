import { IsOptional, IsString, IsUUID } from 'class-validator';

export class RemoveSubmissionDto {
  @IsUUID()
  targetSignId!: string;

  @IsString()
  @IsOptional()
  reason?: string;
}


