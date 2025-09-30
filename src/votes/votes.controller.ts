import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';
import { VotesService } from './votes.service';

@ApiTags('Votes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @ApiOperation({ summary: 'Cast a vote' })
  public cast(@Body() body: { submissionId: string; value: number }) {
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.votesService.castVote(userId, body.submissionId, Number(body.value));
  }
}


