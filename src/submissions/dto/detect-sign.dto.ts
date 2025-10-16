import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for AI sign detection
 */
export class DetectSignResponseDto {
  @ApiProperty({
    description: 'Detected sign type',
    example: 'Stop Sign'
  })
  signType: string;

  @ApiProperty({
    description: 'Confidence score (0-1)',
    example: 0.95,
    minimum: 0,
    maximum: 1
  })
  confidence: number;

  @ApiProperty({
    description: 'Suggested description for the sign',
    example: 'Red octagonal stop sign',
    required: false
  })
  suggestedDescription?: string;
}

