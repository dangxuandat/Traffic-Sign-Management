import { ApiProperty } from '@nestjs/swagger';

/**
 * Submission location DTO
 */
export class LocationDto {
  @ApiProperty({ description: 'Latitude coordinate', example: 40.7128 })
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate', example: -74.0060 })
  longitude: number;
}

/**
 * User profile in submission response
 */
export class SubmissionUserDto {
  @ApiProperty({ description: 'User ID', example: 1 })
  userId: number;

  @ApiProperty({ description: 'Username', example: 'john_doe' })
  username: string;

  @ApiProperty({ description: 'User email', example: 'john@example.com' })
  email: string;

  @ApiProperty({ description: 'User role', enum: ['user', 'admin', 'staff'] })
  role: string;
}

/**
 * Submission response DTO
 */
export class SubmissionResponseDto {
  @ApiProperty({ description: 'Unique submission identifier', example: 1 })
  submissionId: number;

  @ApiProperty({ description: 'User who submitted', type: SubmissionUserDto })
  user: SubmissionUserDto;

  @ApiProperty({ description: 'Type of traffic sign', example: 'Stop Sign', nullable: true })
  signType: string | null;

  @ApiProperty({ description: 'Description of the submission', example: 'Stop sign at intersection', nullable: true })
  description: string | null;

  @ApiProperty({ description: 'Geographic location', type: LocationDto, nullable: true })
  location: LocationDto | null;

  @ApiProperty({ description: 'URL to uploaded image', example: '/uploads/submissions/image123.jpg', nullable: true })
  imageUrl: string | null;

  @ApiProperty({ description: 'Submission status', enum: ['pending', 'approved', 'rejected'], example: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @ApiProperty({ description: 'Submission creation date', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date', example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;
}

/**
 * Create submission response DTO
 */
export class CreateSubmissionResponseDto {
  @ApiProperty({ description: 'Created submission', type: SubmissionResponseDto })
  submission: SubmissionResponseDto;

  @ApiProperty({ description: 'Success message', example: 'Submission created successfully! 5 TSL Coins deducted. New balance: 15' })
  message: string;
}


/**
 * Submission list response DTO
 */
export class SubmissionListResponseDto {
  @ApiProperty({ description: 'List of submissions', type: [SubmissionResponseDto] })
  submissions: SubmissionResponseDto[];

  @ApiProperty({ description: 'Total count', example: 25 })
  total: number;
}
