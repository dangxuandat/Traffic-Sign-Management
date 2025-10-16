import {
  Controller,
  Post,
  Get,
  Body,
  UseInterceptors,
  UploadedFile,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto, DetectSignResponseDto, CreateSubmissionResponseDto, SubmissionResponseDto, SubmissionListResponseDto } from './dto';
import { CurrentUser } from '../auth/decorators';
import { User } from '../entities/user.entity';
import { Submission } from '../entities/submission.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiConsumes, ApiParam } from '@nestjs/swagger';
import { ErrorResponseDto } from '../auth/dto';

/**
 * Submissions controller
 * Handles traffic sign submission endpoints
 */
@ApiTags('Submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  /**
   * Create a new traffic sign submission
   * Costs 5 TSL Coins
   */
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Create a new traffic sign submission',
    description: 'Submit a new traffic sign with image and location. Costs 5 TSL Coins.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateSubmissionDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Submission created successfully',
    type: CreateSubmissionResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Validation error - Invalid input data or insufficient coins',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async createSubmission(
    @CurrentUser() user: User,
    @Body() createSubmissionDto: CreateSubmissionDto,
    @UploadedFile() image?: Express.Multer.File,
  ): Promise<{ submission: Submission; message: string }> {
    const submission = await this.submissionsService.createSubmission(
      user.userId,
      createSubmissionDto,
      image,
    );

    return {
      submission,
      message: `Submission created successfully! 5 TSL Coins deducted. New balance: ${user.coinBalance - 5}`,
    };
  }

  /**
   * Get current user's submissions
   */
  @Get('my')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Get current user\'s submissions',
    description: 'Retrieve all submissions created by the authenticated user'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User submissions retrieved successfully',
    type: [SubmissionResponseDto]
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async getMySubmissions(@CurrentUser() user: User): Promise<Submission[]> {
    return this.submissionsService.getUserSubmissions(user.userId);
  }

  /**
   * Get all submissions (admin view)
   */
  @Get()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Get all submissions',
    description: 'Retrieve all submissions in the system (admin view)'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'All submissions retrieved successfully',
    type: [SubmissionResponseDto]
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async getAllSubmissions(): Promise<Submission[]> {
    return this.submissionsService.getAllSubmissions();
  }

  /**
   * Get submission by ID
   */
  @Get(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Get submission by ID',
    description: 'Retrieve a specific submission by its ID'
  })
  @ApiParam({ name: 'id', description: 'Submission ID', type: 'integer', example: 1 })
  @ApiResponse({ 
    status: 200, 
    description: 'Submission retrieved successfully',
    type: SubmissionResponseDto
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
  async getSubmissionById(@Param('id', ParseIntPipe) id: number): Promise<Submission> {
    return this.submissionsService.getSubmissionById(id);
  }

  /**
   * Detect traffic sign from uploaded image using AI
   * Returns predicted sign type and confidence score
   */
  @Post('detect')
  @UseInterceptors(FileInterceptor('image'))
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Detect traffic sign using AI',
    description: 'Upload an image to detect traffic sign type using AI model'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file for AI detection',
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file of the traffic sign'
        }
      },
      required: ['image']
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Sign detection completed successfully',
    type: DetectSignResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Bad request - Image file required or invalid format',
    type: ErrorResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    type: ErrorResponseDto
  })
  async detectSign(@UploadedFile() image: Express.Multer.File): Promise<DetectSignResponseDto> {
    if (!image) {
      throw new Error('Image file is required');
    }
    return this.submissionsService.detectSignFromImage(image);
  }
}

