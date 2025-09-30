import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateSignTypeDto } from './dto/create-sign-type.dto';
import { UpdateSignTypeDto } from './dto/update-sign-type.dto';
import { CreateTrafficSignDto } from './dto/create-traffic-sign.dto';
import { UpdateTrafficSignDto } from './dto/update-traffic-sign.dto';
import { SignCategory } from '../entities/sign-type.entity';
import { Roles } from '../users/utils/roles.decorator';
import { UserRole } from '../entities/user.entity';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Sign Type endpoints
  @Post('sign-types')
  @ApiOperation({ summary: 'Create a new sign type' })
  @ApiResponse({ status: 201, description: 'Sign type created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Sign type code already exists' })
  async createSignType(@Body() createSignTypeDto: CreateSignTypeDto) {
    return await this.adminService.createSignType(createSignTypeDto);
  }

  @Get('sign-types')
  @ApiOperation({ summary: 'Get all sign types' })
  @ApiResponse({ status: 200, description: 'List of all sign types' })
  async findAllSignTypes(@Query('category') category?: SignCategory) {
    if (category) {
      return await this.adminService.findSignTypesByCategory(category);
    }
    return await this.adminService.findAllSignTypes();
  }

  @Get('sign-types/:id')
  @ApiOperation({ summary: 'Get sign type by ID' })
  @ApiResponse({ status: 200, description: 'Sign type found' })
  @ApiResponse({ status: 404, description: 'Sign type not found' })
  async findSignTypeById(@Param('id') id: string) {
    return await this.adminService.findSignTypeById(id);
  }

  @Patch('sign-types/:id')
  @ApiOperation({ summary: 'Update sign type' })
  @ApiResponse({ status: 200, description: 'Sign type updated successfully' })
  @ApiResponse({ status: 404, description: 'Sign type not found' })
  async updateSignType(
    @Param('id') id: string,
    @Body() updateSignTypeDto: UpdateSignTypeDto,
  ) {
    return await this.adminService.updateSignType(id, updateSignTypeDto);
  }

  @Delete('sign-types/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete sign type' })
  @ApiResponse({ status: 204, description: 'Sign type deleted successfully' })
  @ApiResponse({ status: 404, description: 'Sign type not found' })
  async deleteSignType(@Param('id') id: string) {
    await this.adminService.deleteSignType(id);
  }

  // Traffic Sign endpoints
  @Post('traffic-signs')
  @ApiOperation({ summary: 'Create a new traffic sign' })
  @ApiResponse({ status: 201, description: 'Traffic sign created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Sign type not found' })
  async createTrafficSign(@Body() createTrafficSignDto: CreateTrafficSignDto) {
    return await this.adminService.createTrafficSign(createTrafficSignDto);
  }

  @Get('traffic-signs')
  @ApiOperation({ summary: 'Get all traffic signs' })
  @ApiResponse({ status: 200, description: 'List of all traffic signs' })
  async findAllTrafficSigns() {
    return await this.adminService.findAllTrafficSigns();
  }

  @Get('traffic-signs/nearby')
  @ApiOperation({ summary: 'Find traffic signs near a location' })
  @ApiResponse({ status: 200, description: 'List of nearby traffic signs' })
  async findTrafficSignsNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius?: number,
    @Query('signTypeId') signTypeId?: string,
  ) {
    return await this.adminService.findTrafficSignsNearby(
      latitude,
      longitude,
      radius,
      signTypeId,
    );
  }

  @Get('traffic-signs/by-type/:signTypeId')
  @ApiOperation({ summary: 'Get traffic signs by type' })
  @ApiResponse({ status: 200, description: 'List of traffic signs by type' })
  async findTrafficSignsByType(@Param('signTypeId') signTypeId: string) {
    return await this.adminService.findTrafficSignsByType(signTypeId);
  }

  @Get('traffic-signs/:id')
  @ApiOperation({ summary: 'Get traffic sign by ID' })
  @ApiResponse({ status: 200, description: 'Traffic sign found' })
  @ApiResponse({ status: 404, description: 'Traffic sign not found' })
  async findTrafficSignById(@Param('id') id: string) {
    return await this.adminService.findTrafficSignById(id);
  }

  @Patch('traffic-signs/:id')
  @ApiOperation({ summary: 'Update traffic sign' })
  @ApiResponse({ status: 200, description: 'Traffic sign updated successfully' })
  @ApiResponse({ status: 404, description: 'Traffic sign not found' })
  async updateTrafficSign(
    @Param('id') id: string,
    @Body() updateTrafficSignDto: UpdateTrafficSignDto,
  ) {
    return await this.adminService.updateTrafficSign(id, updateTrafficSignDto);
  }

  @Delete('traffic-signs/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete traffic sign' })
  @ApiResponse({ status: 204, description: 'Traffic sign deleted successfully' })
  @ApiResponse({ status: 404, description: 'Traffic sign not found' })
  async deleteTrafficSign(@Param('id') id: string) {
    await this.adminService.deleteTrafficSign(id);
  }
}
