import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { RemoveSubmissionDto } from './dto/remove-submission.dto';

@ApiTags('Submissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a submission (add/update/remove)' })
  public create(
    @Body() dto: CreateSubmissionDto,
  ) {
    // TODO: derive userId from JWT once request typing is present
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.submissionsService.create(userId, dto);
  }

  @Patch(':submissionId')
  @ApiOperation({ summary: 'Update a submission' })
  public update(
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @Body() dto: UpdateSubmissionDto,
  ) {
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.submissionsService.update(userId, submissionId, dto);
  }

  @Post(':submissionId/remove')
  @ApiOperation({ summary: 'Remove a submission' })
  public remove(
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @Body() dto: RemoveSubmissionDto,
  ) {
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.submissionsService.remove(userId, submissionId, dto);
  }
}


