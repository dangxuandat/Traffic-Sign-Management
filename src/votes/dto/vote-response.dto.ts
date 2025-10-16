import { ApiProperty } from '@nestjs/swagger';

/**
 * Vote statistics DTO
 */
export class VoteStatsDto {
  @ApiProperty({ description: 'Total upvotes', example: 8 })
  upvotes: number;

  @ApiProperty({ description: 'Total downvotes', example: 2 })
  downvotes: number;

  @ApiProperty({ description: 'Approval percentage', example: 80.0 })
  approvalPercentage: number;

  @ApiProperty({ description: 'Total votes', example: 10 })
  totalVotes: number;
}

/**
 * Pending submission with vote stats DTO
 */
export class PendingSubmissionDto {
  @ApiProperty({ description: 'Submission ID', example: 1 })
  submissionId: number;

  @ApiProperty({ description: 'Sign type', example: 'Stop Sign' })
  signType: string;

  @ApiProperty({ description: 'Description', example: 'Stop sign at intersection' })
  description: string;

  @ApiProperty({ description: 'Image URL', example: '/uploads/submissions/image123.jpg' })
  imageUrl: string;

  @ApiProperty({ description: 'Submission status', enum: ['pending', 'approved', 'rejected'] })
  status: string;

  @ApiProperty({ description: 'Submission creation date', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Vote statistics', type: VoteStatsDto })
  voteStats: VoteStatsDto;

  @ApiProperty({ description: 'User has already voted', example: false })
  hasVoted: boolean;

  @ApiProperty({ description: 'User vote value if voted', example: 1, nullable: true })
  userVote: number | null;
}

/**
 * Cast vote response DTO
 */
export class CastVoteResponseDto {
  @ApiProperty({ description: 'Success message', example: 'Vote cast successfully' })
  message: string;

  @ApiProperty({ description: 'Created vote ID', example: 1 })
  voteId: number;

  @ApiProperty({ description: 'Vote value', example: 1 })
  voteValue: number;

  @ApiProperty({ description: 'Vote weight', example: 1.0 })
  weight: number;

  @ApiProperty({ description: 'Submission ID', example: 1 })
  submissionId: number;

  @ApiProperty({ description: 'User ID', example: 1 })
  userId: number;

  @ApiProperty({ description: 'Vote creation date', example: '2024-01-15T10:30:00Z' })
  createdAt: Date;
}

/**
 * Pending submissions response DTO
 */
export class PendingSubmissionsResponseDto {
  @ApiProperty({ description: 'List of pending submissions', type: [PendingSubmissionDto] })
  submissions: PendingSubmissionDto[];

  @ApiProperty({ description: 'Total pending submissions', example: 15 })
  total: number;
}

