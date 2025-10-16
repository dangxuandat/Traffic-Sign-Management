import { IsInt, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for casting a vote on a submission
 */
export class CastVoteDto {
  @ApiProperty({
    description: 'ID of the submission to vote on',
    example: 1
  })
  @IsInt()
  submissionId: number;

  @ApiProperty({
    description: 'Vote value: 1 for upvote, -1 for downvote',
    example: 1,
    enum: [-1, 1]
  })
  @IsIn([-1, 1], { message: 'Vote value must be -1 (downvote) or 1 (upvote)' })
  voteValue: -1 | 1;
}

