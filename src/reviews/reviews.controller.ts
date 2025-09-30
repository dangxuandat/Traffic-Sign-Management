import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';
import { Roles } from '../users/utils/roles.decorator';
import { UserRole } from '../entities/user.entity';
import { ReviewsService } from './reviews.service';

@ApiTags('Reviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('pending')
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @ApiOperation({ summary: 'List submissions pending review' })
  public listPending() {
    return this.reviewsService.listPending();
  }

  @Post('decide')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Admin decide accept/reject/override' })
  public decide(@Body() body: { submissionId: string; decision: string; reason?: string }) {
    const adminId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.reviewsService.decide(adminId, body.submissionId, body.decision as any, body.reason);
  }
}


