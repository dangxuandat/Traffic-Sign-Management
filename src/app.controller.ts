import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Public, CurrentUser } from './auth/decorators';
import { User } from './entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { HealthCheckResponseDto, ProfileResponseDto } from './app.dto';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({ 
    summary: 'Health check endpoint',
    description: 'Returns a simple health check message to verify the API is running'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'API is running successfully',
    type: HealthCheckResponseDto
  })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('profile')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Get user profile',
    description: 'Returns the authenticated user\'s profile information including coin balance and reputation'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile retrieved successfully',
    type: ProfileResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token'
  })
  getProfile(@CurrentUser() user: User) {
    return {
      message: 'This is a protected route',
      user: {
        userId: user.userId,
        username: user.username,
        email: user.email,
        role: user.role,
        coinBalance: user.coinBalance,
        reputation: user.reputation,
      },
    };
  }
}
