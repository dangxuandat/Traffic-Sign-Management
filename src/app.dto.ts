import { ApiProperty } from '@nestjs/swagger';

/**
 * Health check response DTO
 */
export class HealthCheckResponseDto {
  @ApiProperty({ description: 'Health check message', example: 'Traffic Sign Management API is running!' })
  message: string;
}

/**
 * User profile data DTO
 */
export class UserProfileDataDto {
  @ApiProperty({ description: 'User ID', example: 1 })
  userId: number;

  @ApiProperty({ description: 'Username', example: 'john_doe' })
  username: string;

  @ApiProperty({ description: 'Email', example: 'john@example.com' })
  email: string;

  @ApiProperty({ description: 'User role', enum: ['user', 'admin', 'staff'] })
  role: string;

  @ApiProperty({ description: 'Coin balance', example: 20 })
  coinBalance: number;

  @ApiProperty({ description: 'Reputation score', example: 0 })
  reputation: number;
}

/**
 * User profile response DTO
 */
export class ProfileResponseDto {
  @ApiProperty({ description: 'Response message', example: 'This is a protected route' })
  message: string;

  @ApiProperty({ description: 'User profile information', type: UserProfileDataDto })
  user: UserProfileDataDto;
}
