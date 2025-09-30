import { Controller, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'List notifications' })
  public list(@Query('page') page?: number, @Query('pageSize') pageSize?: number) {
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.notificationsService.list(userId, Number(page ?? 1), Number(pageSize ?? 20));
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  public markRead(@Param('id', new ParseUUIDPipe()) id: string) {
    const userId = (global as any).__debugUserId ?? '00000000-0000-0000-0000-000000000000';
    return this.notificationsService.markRead(userId, id);
  }
}


