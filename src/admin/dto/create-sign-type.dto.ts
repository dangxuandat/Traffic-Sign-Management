import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SignCategory } from '../../entities/sign-type.entity';

export class CreateSignTypeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsEnum(SignCategory)
  category!: SignCategory;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
}
