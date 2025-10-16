import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object for creating a traffic sign submission
 */
export class CreateSubmissionDto {
  @ApiProperty({
    description: 'Type of traffic sign',
    example: 'Stop Sign'
  })
  @IsString()
  @IsNotEmpty()
  signType: string;

  @ApiProperty({
    description: 'Optional description of the submission',
    example: 'Stop sign at busy intersection',
    required: false
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Latitude coordinate (-90 to 90)',
    example: 40.7128,
    minimum: -90,
    maximum: 90
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate (-180 to 180)',
    example: -74.0060,
    minimum: -180,
    maximum: 180
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiProperty({
    description: 'Image file of the traffic sign',
    type: 'string',
    format: 'binary',
    required: false
  })
  @IsOptional()
  image?: Express.Multer.File;
}

