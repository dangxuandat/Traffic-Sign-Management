import { ApiProperty } from '@nestjs/swagger';

/**
 * User profile response DTO
 */
export class UserProfileDto {
  @ApiProperty({ description: 'Unique user identifier', example: 1 })
  userId: number;

  @ApiProperty({ description: 'Username', example: 'john_doe' })
  username: string;

  @ApiProperty({ description: 'User email address', example: 'john@example.com' })
  email: string;

  @ApiProperty({ description: 'User role', enum: ['user', 'admin', 'staff'], example: 'user' })
  role: 'user' | 'admin' | 'staff';

  @ApiProperty({ description: 'User coin balance', example: 20 })
  coinBalance: number;

  @ApiProperty({ description: 'User reputation score', example: 0 })
  reputation: number;

  @ApiProperty({ description: 'User expertise level', example: 0 })
  expertiseLevel: number;

  @ApiProperty({ description: 'Account creation date', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date', example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;
}

/**
 * Authentication response DTO
 */
export class AuthResponseDto {
  @ApiProperty({ description: 'User profile information', type: UserProfileDto })
  user: UserProfileDto;

  @ApiProperty({ description: 'JWT access token', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ description: 'Response message', example: 'Registration successful! You received 20 TSL Coins.' })
  message: string;
}

/**
 * Error response DTO
 */
export class ErrorResponseDto {
  @ApiProperty({ description: 'Error message', example: 'Invalid credentials' })
  message: string;

  @ApiProperty({ description: 'Error code', example: 'UNAUTHORIZED' })
  error: string;

  @ApiProperty({ description: 'HTTP status code', example: 401 })
  statusCode: number;

  @ApiProperty({ description: 'Request ID for tracking', example: 'req_123456789' })
  requestId: string;
}
