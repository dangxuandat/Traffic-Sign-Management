import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { VotesService } from './votes.service';
import { CastVoteDto, CastVoteResponseDto, PendingSubmissionsResponseDto } from './dto';
import { CurrentUser } from '../auth/decorators';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { ErrorResponseDto } from '../auth/dto';

/**
 * Controller for community voting endpoints
 */
@ApiTags('Voting')
@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  /**
   * Get all pending submissions available for voting
   * @returns List of pending submissions with voting statistics
   */
  @Get('pending-submissions')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Get pending submissions for voting',
    description: 'Retrieve all pending submissions available for community voting with vote statistics'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Pending submissions retrieved successfully',
    type: PendingSubmissionsResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async getPendingSubmissions(@CurrentUser('userId') userId: number) {
    return this.votesService.getPendingSubmissions(userId);
  }

  /**
   * Cast a vote on a submission
   * @param userId - ID of the voting user (from JWT token)
   * @param castVoteDto - Vote details (submission ID and vote value)
   * @returns Success message and created vote
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Cast a vote on a submission',
    description: 'Cast an upvote (1) or downvote (-1) on a pending submission. Each user can only vote once per submission.'
  })
  @ApiBody({ type: CastVoteDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Vote cast successfully',
    type: CastVoteResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Bad request - Invalid vote data or already voted',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Submission not found',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async castVote(
    @CurrentUser('userId') userId: number,
    @Body() castVoteDto: CastVoteDto,
  ) {
    return this.votesService.castVote(userId, castVoteDto);
  }
}

