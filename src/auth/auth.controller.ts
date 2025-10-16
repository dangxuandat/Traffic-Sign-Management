import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, AuthResponseDto, ErrorResponseDto } from './dto';
import { Public } from './decorators';
import { User } from '../entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

/**
 * Authentication controller
 * Handles user registration and login
 */
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Register a new user
   * @param registerDto Registration credentials
   * @returns Registered user and JWT token
   */
  @Public()
  @Post('register')
  @ApiOperation({ 
    summary: 'Register a new user',
    description: 'Creates a new user account and returns JWT token. New users receive 20 TSL Coins.'
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ 
    status: 201, 
    description: 'User registered successfully',
    type: AuthResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error - Invalid input data',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflict - Username or email already exists',
    type: ErrorResponseDto
  })
  async register(
    @Body() registerDto: RegisterDto,
  ): Promise<{ user: User; accessToken: string; message: string }> {
    const result = await this.authService.register(registerDto);
    return {
      ...result,
      message: 'Registration successful! You received 20 TSL Coins.',
    };
  }

  /**
   * Login user
   * @param loginDto Login credentials
   * @returns User data and JWT token
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Login user',
    description: 'Authenticates user credentials and returns JWT token'
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    type: AuthResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error - Invalid input data',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid credentials',
    type: ErrorResponseDto
  })
  async login(
    @Body() loginDto: LoginDto,
  ): Promise<{ user: User; accessToken: string; message: string }> {
    const result = await this.authService.login(loginDto);
    return {
      ...result,
      message: 'Login successful',
    };
  }
}

